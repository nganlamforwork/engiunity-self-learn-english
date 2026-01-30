-- Initial schema setup for Engiunity

-- 1. Users table
CREATE TABLE users
(
    id         BIGINT AUTO_INCREMENT NOT NULL,
    name       VARCHAR(255)          NOT NULL,
    email      VARCHAR(255)          NOT NULL,
    password   VARCHAR(255)          NOT NULL,
    role       VARCHAR(50)           NOT NULL,
    created_at DATETIME              NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME              NULL,
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uc_users_email UNIQUE (email)
);

-- 2. Profiles table (Extended info)
CREATE TABLE profiles
(
    id            BIGINT AUTO_INCREMENT NOT NULL,
    user_id       BIGINT                NOT NULL,
    bio           TEXT   NULL,
    phone_number  VARCHAR(20) NULL,
    date_of_birth DATE   NULL,
    addresses     TEXT   NULL,
    avatar_url    TEXT   NULL,
    preferences   JSON   NULL,
    created_at    DATETIME              NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at    DATETIME              NULL,
    CONSTRAINT pk_profiles PRIMARY KEY (id),
    CONSTRAINT uc_profiles_user_id UNIQUE (user_id),
    CONSTRAINT fk_profiles_on_users FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- 3. Module table (Infrastructure)
CREATE TABLE module
(
    id   TINYINT AUTO_INCREMENT NOT NULL,
    name VARCHAR(255)           NOT NULL,
    CONSTRAINT pk_module PRIMARY KEY (id)
);
