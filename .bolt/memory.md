# Project memory

## Product intent & audience

- Shiksha Setu: education-support platform (built on user's existing published project; preserve it, never recreate).
- Features: homepage intro, student registration, student records with search, admin dashboard with stats, verification workflow, school admission tracking, district-wise reports, PDF report generation, AI education guidance assistant.
- Audience: public visitors (registration, anonymous stats) vs. signed-in staff (records, verification, dashboards).

## Brand personality & voice

- Professional, trustworthy, protective of children's welfare; service-oriented tone.
- PDF reports include a confidentiality note and platform header branding.

## Visual design & UX direction

- Professional blue-and-white theme, consistent across all pages.
- Fully responsive (mobile + desktop); all buttons/forms functional.
- Lucide icons for logos/iconography; homepage uses live anonymous counters and feature sections (data protection, PDFs, AI assistant).

## Decisions, constraints & rationale

- Stack: Vite + React + Tailwind, `@/` path alias (per `.bolt/prompt` global instructions).
- Auth + database storage via Bolt's built-in secure auth/DB; staff-only access enforced at database level for children's personal data (names, phones, addresses).
- Public pages show only anonymous aggregate counts — verified by a DB security check.
- Unauthenticated users can submit registration but cannot browse records; records search runs only for signed-in staff.
- One official staff account was created for the user; credentials were delivered in chat and must never be stored in memory or code comments.
- PDF exports: district report (public), records list export and per-child profile PDF (staff only).
- Fictional sample data only; children's privacy is a hard requirement.
- Workflow lessons: auth-related files with JSX must use `.tsx`; avoid stray placeholder code; page title set for browser tabs/SEO.

## Open questions & assumptions

- Assume admin/staff roles are handled via the single staff account for now; role-based multi-user structure not yet confirmed.
- Verification and admission-tracking workflows follow sensible defaults; user hasn't specified detailed state transitions.
- User may change staff credentials later; no rotation process defined.
- AI assistant implementation details (model, boundaries) are internal; it only exposes anonymous data publicly.