ALTER TABLE users
    ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'SELLER' AFTER password,
    ADD COLUMN must_change_password BOOLEAN NOT NULL DEFAULT FALSE AFTER role,
    ADD UNIQUE KEY users_email_unique (email);
