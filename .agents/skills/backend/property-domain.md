# Property Domain Skill

Use for listings, search, approval, customer dashboard, property detail, and property ownership rules.

## Required Reads

- `docs/PROJECT_BRIEF.md`
- `docs/ARCHITECTURE.md`
- `docs/API_CONTRACT.md`

## Rules

- Customer-created listings start as `PENDING`.
- Public APIs only show `APPROVED` listings.
- Customer update/delete requires ownership.
- Admin moderation can approve, reject, or delete any listing.

## Workflow

1. Model `Property` and `PropertyImage`.
2. Create schema migrations.
3. Implement customer CRUD.
4. Implement public approved-listing search.
5. Implement admin moderation.
6. Add search and ownership indexes.
7. Test status and ownership rules.

