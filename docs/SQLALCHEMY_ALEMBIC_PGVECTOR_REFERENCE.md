# Beginner's Reference: PostgreSQL, SQLAlchemy, Alembic & `pgvector`

A plain-English handbook using a simple **Library / Bookshop** example (`authors`, `books`, `article_chunks`). Every concept is explained in everyday words before showing the code.

---

## First: How All the Pieces Fit Together

- **PostgreSQL** = the actual database (the filing cabinet running in Docker that stores your data on disk).
- **SQLAlchemy** = a Python helper that translates your Python classes into SQL so you don't have to write raw SQL strings for everything.
- **Alembic** = "Git for your database tables." When you add or change a Python table class, Alembic creates a step-by-step recipe (a *migration*) to update PostgreSQL safely.
- **`pgvector`** = a PostgreSQL add-on that lets the database store and search AI number lists (*embeddings*) for meaning-based search.

---

## 1. Talking Directly to Postgres Inside Docker (`psql`)

`psql` is just a terminal program for typing commands directly into PostgreSQL. Since Postgres lives inside Docker, you run `psql` *inside* the container:

```powershell
# Run one SQL command and immediately come back to PowerShell
docker compose exec db psql -U myuser -d mydb -c "CREATE EXTENSION IF NOT EXISTS vector;"

# Open an interactive Postgres terminal (type \q to leave)
docker compose exec db psql -U myuser -d mydb
```

**4 shortcut commands inside `psql`:**
- `\dx` — show enabled add-ons (check that `vector` is turned on)
- `\dt` — list all tables that exist right now
- `\d books` — show all columns and rules inside the `books` table
- `\q` — quit back to PowerShell

---

## 2. Turning Python Classes Into Database Tables (SQLAlchemy)

Think of each Python class as **one spreadsheet tab** (a table), and each line inside the class as **one column**:

- **`Base`** = the shared parent class. Every table inherits from `Base` so SQLAlchemy knows "hey, this class is a database table."
- **`Mapped[str]`** = "this column holds text and **cannot** be empty."
- **`Mapped[str | None]`** = "this column holds text and **can** be empty (`None` / `NULL`)."
- **`mapped_column(...)`** = extra rules for that column:
  - `primary_key=True` = the unique ID badge for every row.
  - `unique=True` = no two rows can have the same value (like two accounts with the same email).
  - `ForeignKey("authors.id")` = links this row to a row in another table (a book belongs to an author).
  - `ondelete="CASCADE"` = if you delete an author, automatically delete all of their books too so no orphan rows are left behind.
  - `UniqueConstraint("author_id", "isbn")` = a combo rule: one author can't add the same ISBN twice.
  - `JSONB` = a flexible column that stores a whole Python dictionary (`{"bio": "..."}`).
  - `server_default=func.now()` = tells Postgres to automatically stamp the current date/time when a row is created.

```python
import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Author(Base):
    __tablename__ = "authors"  # actual table name in Postgres

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    profile_json: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class Book(Base):
    __tablename__ = "books"
    __table_args__ = (
        # Combo rule: the same author cannot have two books with the same ISBN
        UniqueConstraint("author_id", "isbn", name="uq_author_isbn"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    author_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("authors.id", ondelete="CASCADE"),
        nullable=False,
    )
    isbn: Mapped[str] = mapped_column(Text, nullable=False)
    title: Mapped[str] = mapped_column(Text, nullable=False)
```

---

## 3. Search Columns & Indexes (`pgvector` + Keyword Search)

When you want to search documents by **both** meaning and exact words, you add two special columns and "indexes" (think of an index like the index in the back of a textbook — it lets Postgres jump straight to the right page instead of reading every single row):

- **`Vector(768)`** = stores a list of 768 numbers representing the *meaning* of a paragraph.
- **`HNSW` index** = a fast lookup index for finding similar vectors.
- **`TSVECTOR` + `Computed(..., persisted=True)`** = Postgres automatically breaks your text into searchable keywords and saves them whenever a row is inserted. You never have to fill this column yourself!
- **`GIN` index** = a fast lookup index for exact keyword search.

```python
import uuid

from pgvector.sqlalchemy import Vector
from sqlalchemy import Computed, ForeignKey, Index, Integer, Text
from sqlalchemy.dialects.postgresql import TSVECTOR, UUID
from sqlalchemy.orm import Mapped, mapped_column


class ArticleChunk(Base):
    __tablename__ = "article_chunks"
    __table_args__ = (
        # Fast meaning search (vectors)
        Index(
            "ix_article_chunks_embedding_hnsw",
            "embedding",
            postgresql_using="hnsw",
            postgresql_ops={"embedding": "vector_cosine_ops"},
        ),
        # Fast exact-word search (keywords)
        Index(
            "ix_article_chunks_tsv_gin",
            "content_tsv",
            postgresql_using="gin",
        ),
        # Fast filtering by book_id
        Index("ix_article_chunks_book_id", "book_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    book_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("books.id", ondelete="CASCADE"), nullable=False
    )
    page_number: Mapped[int] = mapped_column(Integer, nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    embedding: Mapped[list[float]] = mapped_column(Vector(768), nullable=False)

    # Postgres fills this column automatically from `content`
    content_tsv: Mapped[str] = mapped_column(
        TSVECTOR,
        Computed("to_tsvector('english', content)", persisted=True),
        nullable=False,
    )
```

---

## 4. Creating & Updating Tables with Alembic (Migrations)

Writing a Python class does **not** automatically create the table in Postgres. **Alembic** compares your Python classes against Postgres and generates a migration script that creates or updates the real tables.

### Step 1 — Set up Alembic once (inside `backend/`)
```powershell
alembic init -t async alembic
```
This creates an `alembic/` folder and `alembic.ini`. We use `-t async` because our FastAPI app uses async Postgres (`asyncpg`).

### Step 2 — Tell `alembic/env.py` where your database and models are
Open `alembic/env.py` and add three things:
1. **Give Alembic your database URL from `.env`** (so no passwords live in `alembic.ini`):
   ```python
   from app.config import settings
   config.set_main_option("sqlalchemy.url", settings.database_url)
   ```
2. **Import every `models.py` file** (if a file isn't imported, Alembic won't know those tables exist!):
   ```python
   from app.database import Base
   import app.authors.models  # noqa: F401
   import app.books.models    # noqa: F401
   ```
3. **Connect `Base.metadata`** so Alembic knows what tables you want:
   ```python
   target_metadata = Base.metadata
   ```

### Step 3 — Generate and run the migration
```powershell
# 1. Auto-generate a migration file in alembic/versions/
alembic revision --autogenerate -m "initial schema"

# 2. Open the newly created file in alembic/versions/ and check it!
#    TIP: If any table uses Vector(...), add `import pgvector` at the top of that file.

# 3. Actually create the tables in Postgres
alembic upgrade head
```

### Step 4 — Undoing a migration (if you want to test from scratch)
```powershell
alembic downgrade -1     # undo the most recent migration
alembic downgrade base   # undo ALL migrations (empty database)
alembic upgrade head     # re-apply everything cleanly
```

---

## 5. Reading & Writing Data in Async Python

Think of `db` (`AsyncSession`) as a **shopping cart** for database changes:
- `await db.execute(select(...))` = ask Postgres for data.
- `db.add(obj)` = put a new row in the cart.
- `await db.commit()` = check out and permanently save it to Postgres.
- `await db.refresh(obj)` = pull back any fields Postgres filled in automatically (like `created_at`).

### Find one row (or `None` if it doesn't exist)
```python
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

async def get_author_by_email(db: AsyncSession, email: str) -> Author | None:
    result = await db.execute(select(Author).where(Author.email == email))
    return result.scalar_one_or_none()
```

### Save a new row
```python
async def create_author(db: AsyncSession, email: str) -> Author:
    author = Author(email=email)
    db.add(author)
    await db.commit()
    await db.refresh(author)
    return author
```

### Insert only if it doesn't already exist (great for seed scripts!)
If you run a seed script twice, a normal insert crashes on duplicate emails. `on_conflict_do_nothing` tells Postgres: *"If this email is already there, just skip it."*
```python
from sqlalchemy.dialects.postgresql import insert

stmt = (
    insert(Author)
    .values(email="alice@library.org", is_verified=True)
    .on_conflict_do_nothing(index_elements=["email"])
)
await db.execute(stmt)
await db.commit()
```

---

## 6. Scrambling Passwords Safely (`pwdlib` + Argon2)

Never save a user's real password in the database. **Hashing** turns `"secret123"` into an unreadable string (`$argon2id$...`) that cannot be reversed, only checked on login:

```python
from pwdlib import PasswordHash

password_hasher = PasswordHash.recommended()  # uses Argon2

# When creating an account:
hashed = password_hasher.hash("my-secret-password")

# When checking a login attempt:
is_correct = password_hasher.verify("my-secret-password", hashed)  # True or False
```

---

## 7. Quick Sanity Check Before Running Alembic

Run this one-liner from your backend folder to verify Python can import all your models with no typos and sees every table:

```powershell
python -c "import app.authors.models, app.books.models; from app.database import Base; print(list(Base.metadata.tables.keys()))"
```

If it prints a list of all your table names with zero errors, you're ready for `alembic revision --autogenerate`.
