-- Migration to add provider column and make password nullable for OAuth2 support
ALTER TABLE users ADD COLUMN provider VARCHAR(50) DEFAULT 'LOCAL';
ALTER TABLE users MODIFY COLUMN password VARCHAR(255) NULL;
