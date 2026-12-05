# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Hospital and outpatient clinicians (attending physicians and registered nurses) reviewing incoming clinical records, and health-information / compliance administrators auditing chart access. Used in bright clinical exam rooms and nursing stations on desktop and laptop screens during active patient shifts.

## Product Purpose

Zenith turns unstructured incoming medical documents (discharge summaries, outside lab PDFs, referral notes, prescriptions) into clinician-verified, safety-checked structured patient records, and lets clinicians ask source-cited questions across a patient's chart. Success means a clinician can verify extracted medications and diagnoses in seconds without missing a drug–allergy conflict.

## Positioning

Combines HL7 FHIR R4 chart import/export, split-screen human-in-the-loop document extraction, deterministic drug-class allergy blocking before any medication enters the chart, and source-cited clinical retrieval in a single clinician workbench.

## Operating Context

Clinicians sign into an authenticated clinical workspace, open a patient's chart, review active allergies and medications in a persistent patient header, inspect uploaded PDFs side-by-side against proposed structured entries, approve or override flagged prescriptions with a documented clinical reason, and consult an inline chart assistant that cites exact document pages.

## Capabilities and Constraints

- Confirmed capabilities (current build): clinician sign-in, HTTP-only JWT cookie session persistence, role-based access (`PHYSICIAN`, `NURSE`, `ADMIN`), 3 sandbox quick-fill/test role buttons for evaluation, patient list & chart workspace, and compliance audit view.
- Upcoming capabilities (in scope): FHIR R4 Bundle import/export, PDF/image upload and split-screen review, deterministic drug–allergy conflict alerts, and source-cited chart assistant.
- Constraint: Synthetic patient records only in sandbox environments; sandbox demo-role buttons are secondary testing utilities, never the primary sign-in UI.

## Brand Commitments

- Name: Zenith.
- Mark: Naked rounded medical cross with negative-space mountain peak, Lagoon Teal gradient (`#2DD4BF` to `#0891B2`) upper cross and Warm Sunset Coral (`#F97316`) mountain mass — **never** enclosed inside a square tile, box, or border container.
- Primary theme: Light mode on a warm ivory/sand ground inspired by modern clinical software, pairing teal and warm coral accents with deep clinical navy ink.
- Voice: Calm, plain clinical English — zero developer buzzwords, protocol acronyms, or milestone labels in the user interface.

## Evidence on Hand

- Final brand mark SVG (`brand/zenith-logo.svg` — bare cross mark without tile box).
- Working FastAPI authentication endpoints (`/api/v1/auth/demo-login`, `/api/v1/auth/me`, `/api/v1/auth/logout`).
- Absence: No real hospital customer logos, clinical trial claims, or HIPAA certification badges exist and must never be fabricated.

## Product Principles

1. Plain clinical language over engineering jargon: every label speaks to a practicing clinician, never to a software developer.
2. Earned familiarity: standard, quiet clinical tables, forms, and headers let patient safety signals stand out immediately.
3. Human authority: automated extractions and assistant answers always defer to explicit clinician review and source citations.
4. Separation of production UI and sandbox tooling: test/demo shortcuts stay unobtrusive and never masquerade as the primary workflow.
