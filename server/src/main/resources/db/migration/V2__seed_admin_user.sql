-- Admin password will be set by application on startup via DataInitializer.
-- This creates the admin record with a placeholder; the app replaces it.
INSERT INTO users (id, name, email, password_hash, role, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'RealNest Admin',
    'admin@realnest.in',
    'PLACEHOLDER_REPLACED_AT_STARTUP',
    'ADMIN',
    NOW(),
    NOW()
) ON CONFLICT (email) DO NOTHING;
