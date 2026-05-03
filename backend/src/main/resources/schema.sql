-- ============================================================
-- Eatsy Database Schema
-- Run: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS eatsy_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE eatsy_db;

-- Users
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    profile_image VARCHAR(500),
    role ENUM('CUSTOMER','RESTAURANT_OWNER','DELIVERY_PARTNER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME,
    updated_at DATETIME
);

-- Restaurants
CREATE TABLE IF NOT EXISTS restaurants (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    cuisine_type VARCHAR(100),
    address TEXT,
    city VARCHAR(100),
    pincode VARCHAR(10),
    latitude DOUBLE,
    longitude DOUBLE,
    contact_phone VARCHAR(15),
    contact_email VARCHAR(150),
    active TINYINT(1) NOT NULL DEFAULT 1,
    is_open TINYINT(1) NOT NULL DEFAULT 1,
    avg_rating DOUBLE,
    total_ratings INT DEFAULT 0,
    opening_time VARCHAR(10),
    closing_time VARCHAR(10),
    estimated_delivery_time VARCHAR(20),
    delivery_fee DOUBLE DEFAULT 0,
    minimum_order DOUBLE DEFAULT 0,
    owner_id BIGINT NOT NULL,
    created_at DATETIME,
    updated_at DATETIME,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

-- Menu Items
CREATE TABLE IF NOT EXISTS menu_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DOUBLE NOT NULL,
    image_url VARCHAR(500),
    category ENUM('STARTER','MAIN_COURSE','DESSERT','BEVERAGE','SNACK','BREAKFAST','LUNCH','DINNER','PIZZA','BURGER','BIRYANI','SOUTH_INDIAN','CHINESE','ITALIAN','OTHER'),
    available TINYINT(1) NOT NULL DEFAULT 1,
    is_veg TINYINT(1) DEFAULT 0,
    avg_rating DOUBLE,
    total_ratings INT DEFAULT 0,
    restaurant_id BIGINT NOT NULL,
    created_at DATETIME,
    updated_at DATETIME,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
);

-- Carts
CREATE TABLE IF NOT EXISTS carts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,
    restaurant_id BIGINT,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
);

-- Cart Items
CREATE TABLE IF NOT EXISTS cart_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cart_id BIGINT NOT NULL,
    menu_item_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id BIGINT NOT NULL,
    restaurant_id BIGINT NOT NULL,
    delivery_partner_id BIGINT,
    status ENUM('PLACED','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PLACED',
    payment_status ENUM('PENDING','PAID','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
    payment_method VARCHAR(20),
    razorpay_order_id VARCHAR(100),
    razorpay_payment_id VARCHAR(100),
    subtotal DOUBLE,
    delivery_fee DOUBLE DEFAULT 0,
    tax DOUBLE DEFAULT 0,
    total_amount DOUBLE,
    delivery_address TEXT,
    delivery_phone VARCHAR(15),
    otp VARCHAR(10),
    estimated_delivery_time VARCHAR(30),
    delivered_at DATETIME,
    cancellation_reason TEXT,
    created_at DATETIME,
    updated_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
    FOREIGN KEY (delivery_partner_id) REFERENCES users(id)
);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    menu_item_id BIGINT NOT NULL,
    item_name VARCHAR(150),
    item_price DOUBLE,
    quantity INT NOT NULL,
    total_price DOUBLE,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

-- Addresses
CREATE TABLE IF NOT EXISTS addresses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    label VARCHAR(50),
    full_address TEXT,
    city VARCHAR(100),
    pincode VARCHAR(10),
    latitude DOUBLE,
    longitude DOUBLE,
    is_default TINYINT(1) DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Reviews
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    restaurant_id BIGINT,
    menu_item_id BIGINT,
    order_id BIGINT,
    rating INT NOT NULL,
    comment TEXT,
    created_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id),
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- ============================================================
-- Seed Data
-- ============================================================

-- Admin user (password: admin123)
INSERT IGNORE INTO users (name, email, password, role, active, created_at, updated_at)
VALUES ('Admin', 'admin@eatsy.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
        'ADMIN', 1, NOW(), NOW());

-- Sample customer (password: password123)
INSERT IGNORE INTO users (name, email, password, phone, role, active, created_at, updated_at)
VALUES ('John Doe', 'john@example.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
        '9876543210', 'CUSTOMER', 1, NOW(), NOW());

-- Sample restaurant owner (password: password123)
INSERT IGNORE INTO users (name, email, password, phone, role, active, created_at, updated_at)
VALUES ('Restaurant Owner', 'owner@eatsy.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
        '9876543211', 'RESTAURANT_OWNER', 1, NOW(), NOW());

-- Sample delivery partner (password: password123)  
INSERT IGNORE INTO users (name, email, password, phone, role, active, created_at, updated_at)
VALUES ('Raju Delivery', 'raju@eatsy.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
        '9876543212', 'DELIVERY_PARTNER', 1, NOW(), NOW());
