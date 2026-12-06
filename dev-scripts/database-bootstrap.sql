-- As neondb_owner
CREATE ROLE randomizer_migrator LOGIN PASSWORD '...';
CREATE ROLE randomizer_app LOGIN PASSWORD '...';

REVOKE ALL ON SCHEMA public FROM PUBLIC;

GRANT USAGE, CREATE ON SCHEMA public TO randomizer_migrator;
GRANT USAGE ON SCHEMA public TO randomizer_app;


--- As randomizer_migrator
ALTER DEFAULT PRIVILEGES
IN SCHEMA public
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLES TO randomizer_app;

ALTER DEFAULT PRIVILEGES
IN SCHEMA public
GRANT USAGE, SELECT
ON SEQUENCES TO randomizer_app;