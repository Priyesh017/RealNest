# Cloudinary Upload Skill

Use for property image upload, image deletion, and persisted media metadata.

## Required Reads

- `server/.env.example`
- `docs/API_CONTRACT.md`

## Workflow

1. Read Cloudinary env names.
2. Validate file type and size.
3. Upload through a Cloudinary service wrapper.
4. Persist URL, public ID, and sort order.
5. Delete remote asset when an image is removed.
6. Return an image DTO, not the raw provider response.
7. Test with a mocked Cloudinary client.

