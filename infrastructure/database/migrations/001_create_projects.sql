-- BEGIN;

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name TEXT NOT NULL,

    description TEXT,

    status TEXT NOT NULL DEFAULT 'planned',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT projects_name_not_blank
        CHECK (char_length(btrim(name)) > 0),

    CONSTRAINT projects_status_not_blank
        CHECK (char_length(btrim(status)) > 0)
);

CREATE INDEX idx_projects_status
    ON projects (status);

CREATE INDEX idx_projects_created_at
    ON projects (created_at DESC, id DESC);

-- COMMIT;