ALTER TABLE projects
    ADD COLUMN imported_files TEXT NOT NULL DEFAULT '[]';
