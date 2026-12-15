BEGIN;

INSERT INTO projects (
    id,
    name,
    description,
    status
)
VALUES
(
    '00000000-0000-4000-8000-000000000001',
    'EMPIRE Core Platform',
    'Enterprise management platform',
    'active'
),
(
    '00000000-0000-4000-8000-000000000002',
    'AI Knowledge Assistant',
    'LLM-powered knowledge management',
    'planned'
)
ON CONFLICT (id) DO NOTHING;

COMMIT;