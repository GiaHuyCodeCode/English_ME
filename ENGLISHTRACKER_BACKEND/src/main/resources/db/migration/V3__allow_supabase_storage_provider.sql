-- V3__allow_supabase_storage_provider.sql
ALTER TABLE media_files DROP CONSTRAINT IF EXISTS media_files_storage_provider_check;
ALTER TABLE media_files ADD CONSTRAINT media_files_storage_provider_check
    CHECK (storage_provider IN ('LOCAL', 'S3', 'DB_BYTEA', 'EXTERNAL_URL', 'SUPABASE'));
