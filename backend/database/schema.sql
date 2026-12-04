-- Smart Wardrobe — Complete MySQL 8 Schema
-- Run the full script on a fresh database, OR run only Section 2 if
-- users, categories, and clothing_items already exist.

-- ============================================================
-- SECTION 1: Core database & tables
-- ============================================================
CREATE DATABASE IF NOT EXISTS smart_wardrobe;
USE smart_wardrobe;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    age INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS clothing_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50),
    color VARCHAR(30) NOT NULL,
    season VARCHAR(20) NOT NULL,
    style VARCHAR(20) NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_clothing_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_clothing_category FOREIGN KEY (category_id) REFERENCES categories(id)
);

INSERT IGNORE INTO categories (name) VALUES
    ('Top'),
    ('Bottom'),
    ('Dress'),
    ('Shoes'),
    ('Outerwear'),
    ('Accessory');

-- ============================================================
-- SECTION 2: Saved / Favorite Outfits tables (Phase 1 addition)
-- ============================================================
CREATE TABLE IF NOT EXISTS saved_outfits (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    occasion VARCHAR(30) NOT NULL,
    season VARCHAR(20),
    score INT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_saved_outfit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS saved_outfit_items (
    saved_outfit_id BIGINT NOT NULL,
    clothing_item_id BIGINT NOT NULL,
    PRIMARY KEY (saved_outfit_id, clothing_item_id),
    CONSTRAINT fk_soi_outfit FOREIGN KEY (saved_outfit_id) REFERENCES saved_outfits(id) ON DELETE CASCADE,
    CONSTRAINT fk_soi_item FOREIGN KEY (clothing_item_id) REFERENCES clothing_items(id) ON DELETE CASCADE
);
