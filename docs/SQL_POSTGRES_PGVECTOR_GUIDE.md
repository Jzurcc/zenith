# SQL -> PostgreSQL -> `pgvector` — Starter Guide (FastAPI-Docs Style)

Databases are where most real engineering bugs (and interview questions) happen.
Luckily, you don't need to memorize a 1,000-page database textbook to build production systems — you just need the core mental models in the right order.

Let's go from **SQL basics**, to **PostgreSQL superpowers**, to **`pgvector` for AI search** — one clean layer at a time.

---

## In a Hurry?

If you only remember **3 sentences**, remember these:
1. **SQL** is the *language* you use to ask a relational database for data.
2. **PostgreSQL** is the *database engine* that runs SQL — plus modern extras like `JSONB`, Full-Text Search (`tsvector`), and transactions.
3. **`pgvector`** is a PostgreSQL *extension* that adds a `VECTOR` data type so your existing Postgres database can also do AI semantic search (no separate Pinecone/Qdrant needed!).

---

## Part 1: Quick SQL Refresher

### Tables, Primary Keys & Foreign Keys
A relational database stores data in **tables** (like strongly-typed spreadsheets) connected by **keys**:
* **Primary Key (`PK`):** A unique ID for every row (e.g., `patients.id`).
* **Foreign Key (`FK`):** A column in Table B that points to a Primary Key in Table A (e.g., `medication_requests.patient_id` -> `patients.id`).
* **`ON DELETE CASCADE`:** Tells the database: *"If a parent row is deleted, automatically delete its child rows too so there are no orphans."*

### The 5 Queries You Use 90% of the Time
Every SQL query you write is a variation of these:

```sql
-- 1. Create a row
INSERT INTO allergy_intolerances (id, patient_id, substance_name, allergen_class)
VALUES ('...', '...', 'Penicillin', 'PENICILLIN');

-- 2. Read + filter + join across two tables
SELECT p.family_name, a.substance_name
FROM patients p
JOIN allergy_intolerances a ON a.patient_id = p.id
WHERE a.clinical_status = 'active'
ORDER BY p.family_name ASC
LIMIT 20;

-- 3. Update specific rows (NEVER forget WHERE!)
UPDATE document_references
SET review_status = 'APPROVED'
WHERE id = 'doc-uuid-here';

-- 4. Aggregate / count by group (analytics)
SELECT clinical_status, COUNT(*) AS total
FROM conditions
GROUP BY clinical_status;
```

### Transactions (`BEGIN` -> `COMMIT` / `ROLLBACK`)
A **transaction** groups multiple SQL statements into an **all-or-nothing** unit.
* If Step 1 (approve document) succeeds, Step 2 (insert extracted medication) succeeds, and Step 3 (insert chunks) crashes -> **`ROLLBACK`** undoes Steps 1 and 2 automatically.
* Your database is never left half-updated.

---

## Part 2: Transitioning to PostgreSQL

SQL is the standard language, but **PostgreSQL** adds features that make it the #1 database for modern backends and AI apps.

### 1. Postgres Data Types You Should Use in Zenith
| Type | What It Is | Why Use It |
| :--- | :--- | :--- |
| **`UUID`** | 128-bit unique ID (`550e8400-e29b-...`) | Safer than `1, 2, 3` auto-increment IDs (attackers can't guess `/patients/4`). |
| **`TIMESTAMPTZ`** | Timestamp **with time zone** | Stores UTC cleanly and converts automatically. **Always** use `TIMESTAMPTZ`, never plain `TIMESTAMP`. |
| **`JSONB`** | **Binary JSON** | Lets you store flexible FHIR nested structures (`names`, `telecoms`) AND query/index inside them fast. *(Modern: always use `JSONB`, never older `JSON`.)* |
| **`TSVECTOR`** | Pre-processed **Full-Text Search** words | Strips stop-words (`"the"`, `"is"`) and stems words (`"prescribed"` -> `"prescrib"`) for fast keyword search. |

### 2. Generated Columns (Auto-Maintained FTS)
In Postgres, you can make a column compute itself automatically whenever a row is inserted or updated:

```sql
content_tsv TSVECTOR GENERATED ALWAYS AS (to_tsvector('english', content)) STORED
```
* **`to_tsvector('english', content)`** — Converts English text in `content` into searchable stemmed tokens.
* **`GENERATED ALWAYS AS (...) STORED`** — Postgres computes and saves it on disk automatically. You never have to manually update `content_tsv` in Python!

### 3. Indexes & `EXPLAIN ANALYZE`
Without an index, Postgres does a **Sequential Scan (`Seq Scan`)** — reading *every single row* from top to bottom (`O(N)`).
With an index, Postgres jumps straight to matching rows (`O(log N)`), just like the index at the back of a textbook.

* **`B-Tree` index (default):** Fast for `=`, `<`, `>`, `ORDER BY` (e.g., `mrn`, `patient_id`, `created_at`).
* **`GIN` index:** Fast for searching *inside* `JSONB` or `TSVECTOR` columns.

> **Tip:** Put `EXPLAIN ANALYZE` in front of any `SELECT` in `psql` to see the exact execution plan and real millisecond runtime!

### 4. Upserts (`INSERT ... ON CONFLICT DO UPDATE`)
Essential for idempotent imports (like Zenith's `POST /fhir/Bundle`):
```sql
INSERT INTO patients (id, mrn, family_name)
VALUES ('...', 'MRN-1001', 'Alvarez')
ON CONFLICT (mrn) DO UPDATE
SET family_name = EXCLUDED.family_name;
```
* **`ON CONFLICT (mrn)`** — If a row with `MRN-1001` already exists, don't crash!
* **`EXCLUDED`** — A special Postgres keyword holding the new row values you just tried to insert.

### 5. CTEs (`WITH ... AS`)
A **Common Table Expression (CTE)** is just a named temporary query that makes complex SQL read top-to-bottom like Python variables:
```sql
WITH active_meds AS (
    SELECT * FROM medication_requests WHERE status = 'active'
)
SELECT patient_id, COUNT(*) FROM active_meds GROUP BY patient_id;
```

---

## Part 3: `pgvector` (AI Semantic Search Inside Postgres)

### What Is a Vector (Embedding)?
Computers can't tell that `"elevated blood sugar"` and `"hyperglycemia"` mean the same thing using plain keyword search.

An **embedding model** (like Gemini Embeddings) converts a chunk of text into a fixed-length list of floating-point numbers — e.g., **768 numbers**:
```text
"elevated blood sugar"  --->  [0.014, -0.321, 0.882, ..., 0.041]  (768 dims)
"hyperglycemia"         --->  [0.016, -0.318, 0.879, ..., 0.039]  (very close!)
"broken left ankle"     --->  [-0.712, 0.405, -0.110, ..., 0.620] (far away!)
```

### Step 1: Enable `pgvector` & Create a Vector Column
First, turn on the extension once per database (in `psql` or your first Alembic migration):
```sql
CREATE EXTENSION IF NOT EXISTS vector;
```
Then add a `VECTOR(768)` column (the number **must** match your embedding model's output dimension):
```sql
CREATE TABLE document_chunks (
    id UUID PRIMARY KEY,
    patient_id UUID NOT NULL,
    content TEXT NOT NULL,
    embedding VECTOR(768)
);
```

### Step 2: Distance Operators (How `pgvector` Measures Similarity)
`pgvector` gives you 3 math operators to compare two vectors:

| Operator | Math | When to Use |
| :--- | :--- | :--- |
| **`<=>`** | **Cosine Distance** (`0` = identical, `2` = opposite) | **Default for text embeddings!** (`1 - (a <=> b)` = cosine similarity). |
| **`<->`** | L2 (Euclidean) Distance | Straight-line distance (when vector magnitude matters). |
| **`<#>`** | Negative Inner Product | Fastest when vectors are already normalized to length 1. |

Example semantic search query:
```sql
SELECT content, 1 - (embedding <=> :query_vec) AS similarity
FROM document_chunks
WHERE patient_id = :patient_id
ORDER BY embedding <=> :query_vec ASC   -- smallest distance = most similar!
LIMIT 5;
```

### Step 3: Vector Indexes (`HNSW` vs. `IVFFlat`)
Without a vector index, Postgres compares `:query_vec` against every row (exact, but slow at scale). `pgvector` offers two approximate nearest-neighbor (ANN) indexes:
* **`HNSW` *(Modern Default — Use This)*:** Fast queries, high recall, and can be created on an empty table!
  ```sql
  CREATE INDEX idx_chunks_embedding_hnsw
  ON document_chunks USING hnsw (embedding vector_cosine_ops);
  ```
* **`IVFFlat` *(Older)*:** Requires training on existing data first and tuning `lists` — skip unless you have a specific memory constraint.

> **Warning:** The index operator class (`vector_cosine_ops`) **must match** the operator in your `ORDER BY` (`<=>`). If they don't match, Postgres silently ignores the index!

### Step 4: Hybrid Search (Vector + FTS + Reciprocal Rank Fusion)
Why combine both?
* **Vector search (`<=>`)** finds synonyms (`"blood sugar"` -> `"hyperglycemia"`).
* **Full-Text Search (`@@`)** nails exact strings (`"Metformin 850mg"`, `"A90"`, `"HbA1c"`).

In Zenith, one clean PostgreSQL CTE fuses both rankings using **Reciprocal Rank Fusion (RRF)**:

```sql
WITH vector_hits AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> :query_vec) AS rank
    FROM document_chunks
    WHERE patient_id = :patient_id
    ORDER BY embedding <=> :query_vec
    LIMIT 20
),
fts_hits AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank(content_tsv, plainto_tsquery('english', :q)) DESC) AS rank
    FROM document_chunks
    WHERE patient_id = :patient_id
      AND content_tsv @@ plainto_tsquery('english', :q)
    LIMIT 20
)
SELECT c.id, c.content, c.page_number,
       COALESCE(1.0 / (60 + v.rank), 0.0) + COALESCE(1.0 / (60 + f.rank), 0.0) AS rrf_score
FROM document_chunks c
LEFT JOIN vector_hits v ON c.id = v.id
LEFT JOIN fts_hits f ON c.id = f.id
WHERE v.id IS NOT NULL OR f.id IS NOT NULL
ORDER BY rrf_score DESC
LIMIT 5;
```

* **`plainto_tsquery('english', :q)`** — Safely turns raw user text into a Postgres full-text query without syntax errors.
* **`@@`** — Postgres's "matches full-text query" operator.
* **`COALESCE(val, 0.0)`** — Replaces `NULL` with `0.0` (if a chunk matched vector search but not keyword search).

---

## Official References & What to Search

* **Docs:**
  * [PostgreSQL Tutorial (Official)](https://www.postgresql.org/docs/current/tutorial.html)
  * [PostgreSQL `JSONB` & Indexing Docs](https://www.postgresql.org/docs/current/datatype-json.html)
  * [PostgreSQL Full-Text Search Docs](https://www.postgresql.org/docs/current/textsearch.html)
  * [`pgvector` Official GitHub README](https://github.com/pgvector/pgvector)
  * [Use The Index, Luke!](https://use-the-index-luke.com/) — best free visual guide to SQL indexes.
* **Exact Search Queries:**
  * `"postgresql explain analyze seq scan vs index scan"`
  * `"pgvector hnsw vector_cosine_ops sqlalchemy alembic"`
  * `"postgresql hybrid search pgvector tsvector reciprocal rank fusion"`
