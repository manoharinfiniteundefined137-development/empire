ALTER TABLE public.projects
    ADD CONSTRAINT projects_name_length
        CHECK (char_length(name) BETWEEN 3 AND 100),

    ADD CONSTRAINT projects_name_trimmed
        CHECK (name = btrim(name)),

    ADD CONSTRAINT projects_description_length
        CHECK (char_length(description) <= 2000),

    ADD CONSTRAINT projects_status_valid
        CHECK (
            status IN (
                'planned',
                'active',
                'completed',
                'archived'
            )
        );

UPDATE public.projects
SET description = ''
WHERE description IS NULL;

ALTER TABLE public.projects
    ALTER COLUMN description SET DEFAULT '',
    ALTER COLUMN description SET NOT NULL;  