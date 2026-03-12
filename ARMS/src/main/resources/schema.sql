DROP TABLE IF EXISTS order_item CASCADE;
DROP TABLE IF EXISTS menu_item_ingredient CASCADE;
DROP TABLE IF EXISTS menu_item_allergen CASCADE;
DROP TABLE IF EXISTS menu_item_dietary_tag CASCADE;
DROP TABLE IF EXISTS alert CASCADE;
DROP TABLE IF EXISTS restaurant_order CASCADE;
DROP TABLE IF EXISTS dining_table CASCADE;
DROP TABLE IF EXISTS waiter CASCADE;
DROP TABLE IF EXISTS kitchen_staff CASCADE;
DROP TABLE IF EXISTS staff CASCADE;
DROP TABLE IF EXISTS menu_item CASCADE;
DROP TABLE IF EXISTS ingredient CASCADE;
DROP TABLE IF EXISTS allergen CASCADE;
DROP TABLE IF EXISTS dietary_tag CASCADE;
DROP TABLE IF EXISTS customer CASCADE;

CREATE TABLE allergen (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE dietary_tag (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE ingredient (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    unit VARCHAR(20), 
    stock_quantity DECIMAL(10, 2) DEFAULT 0.00,
    is_allergen BOOLEAN DEFAULT FALSE
);

CREATE TABLE customer (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL
);

CREATE TABLE staff (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('Waiter', 'Kitchen Staff', 'Admin', 'Manager')),
    is_working BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE waiter (
    staff_id INT PRIMARY KEY REFERENCES staff(id) ON DELETE CASCADE
);

CREATE TABLE kitchen_staff (
    staff_id INT PRIMARY KEY REFERENCES staff(id) ON DELETE CASCADE
);

CREATE TABLE manager (
    staff_id INT PRIMARY KEY REFERENCES staff(id) ON DELETE CASCADE
);

CREATE TABLE menu_item (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(255) NOT NULL DEFAULT 'Main',
    calories INT NOT NULL DEFAULT 0,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    available BOOLEAN DEFAULT false,
    stock_quantity INT DEFAULT 0,
    prep_time INT DEFAULT 0
);

CREATE TABLE dining_table (
    id SERIAL PRIMARY KEY,
    assigned_waiter_id INT REFERENCES waiter(staff_id) ON DELETE SET NULL
);

CREATE TABLE alert (
    id SERIAL PRIMARY KEY,
    table_id INT NOT NULL REFERENCES dining_table(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'PENDING'
);

CREATE TABLE restaurant_order (
    id SERIAL PRIMARY KEY,
    table_id INT NOT NULL REFERENCES dining_table(id) ON DELETE CASCADE,
    customer_id INT NOT NULL REFERENCES customer(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'PLACED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivered_at TIMESTAMP
);

CREATE TABLE menu_item_ingredient (
    item_id INT REFERENCES menu_item(id) ON DELETE CASCADE,
    ingredient_id INT REFERENCES ingredient(id) ON DELETE CASCADE,
    quantity_required DECIMAL(10, 2) NOT NULL, 
    PRIMARY KEY (item_id, ingredient_id)
);

CREATE TABLE menu_item_allergen (
    item_id INT REFERENCES menu_item(id) ON DELETE CASCADE,
    allergen_id INT REFERENCES allergen(id) ON DELETE CASCADE,
    PRIMARY KEY (item_id, allergen_id)
);

CREATE TABLE menu_item_dietary_tag (
    item_id INT REFERENCES menu_item(id) ON DELETE CASCADE,
    tag_id INT REFERENCES dietary_tag(id) ON DELETE CASCADE,
    PRIMARY KEY (item_id, tag_id)
);

CREATE TABLE order_item (
    order_id INT REFERENCES restaurant_order(id) ON DELETE CASCADE,
    item_id INT REFERENCES menu_item(id) ON DELETE CASCADE,
    quantity INT NOT NULL DEFAULT 1,
    PRIMARY KEY (order_id, item_id)
);
