DROP TABLE IF EXISTS dining_table CASCADE;
DROP TABLE IF EXISTS menu CASCADE;
DROP TABLE IF EXISTS menu_item CASCADE;
DROP TABLE IF EXISTS staff CASCADE;
DROP TABLE IF EXISTS waiter CASCADE;
DROP TABLE IF EXISTS kitchen_staff CASCADE;
DROP TABLE IF EXISTS restaurant_order CASCADE;
DROP TABLE IF EXISTS order_item CASCADE;
DROP TABLE IF EXISTS customer CASCADE;
DROP TABLE IF EXISTS alert CASCADE;
DROP TABLE IF EXISTS ingredient CASCADE;
DROP TABLE IF EXISTS menu_item_ingredient CASCADE;

CREATE TABLE dining_table(
  id SERIAL PRIMARY KEY,
  assigned_waiter_id INT NOT NULL REFERENCES waiter(staff_id)
);

CREATE TABLE customer (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL
);

CREATE TABLE menu_item (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  category VARCHAR(255),
  calories INT,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  available BOOLEAN,
  prep_time INT
);

CREATE TABLE restaurant_order (
  id SERIAL PRIMARY KEY,
  table_id INT NOT NULL,
  customer_id INT NOT NULL,
  status VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  delivered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (table_id) REFERENCES dining_table(id),
  FOREIGN KEY (customer_id) REFERENCES customer(id)
);

CREATE TABLE order_item (
  order_id INT,
  item_id INT,
  quantity INT DEFAULT 1,

  PRIMARY KEY (order_id, item_id),

  FOREIGN KEY (order_id)
    REFERENCES restaurant_order(id)
    ON DELETE CASCADE,

  FOREIGN KEY (item_id)
    REFERENCES menu_item(id)
    ON DELETE CASCADE
);

CREATE TABLE staff (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  is_working BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE waiter (
  staff_id INT PRIMARY KEY REFERENCES staff(id) ON DELETE CASCADE
);

CREATE TABLE kitchen_staff (
  staff_id INT PRIMARY KEY REFERENCES staff(id) ON DELETE CASCADE
);


CREATE TABLE alert (
  id SERIAL PRIMARY KEY,
  table_id INT NOT NULL REFERENCES dining_table(id),
  type VARCHAR(50),
  time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50)
);

CREATE TABLE dietary_tag (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50)
);

CREATE TABLE menu_item_dietary_tag (
  item_id INT REFERENCES menu_item(id),
  tag_id INT REFERENCES dietary_tag(id),
  PRIMARY KEY (item_id, tag_id)
);

CREATE TABLE ingredient (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  unit VARCHAR(20), 
  stock_quantity DECIMAL(10, 2) DEFAULT 0.00,
  is_allergen BOOLEAN DEFAULT FALSE
);

CREATE TABLE menu_item_ingredient (
  item_id INT REFERENCES menu_item(id) ON DELETE CASCADE,
  ingredient_id INT REFERENCES ingredient(id) ON DELETE CASCADE,
  quantity_required DECIMAL(10, 2) NOT NULL, 
  PRIMARY KEY (item_id, ingredient_id)
);


CREATE TABLE allergen (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50)
);

CREATE TABLE menu_item_allergen (
  item_id INT REFERENCES menu_item(id),
  allergen_id INT REFERENCES allergen(id),
  PRIMARY KEY (item_id, allergen_id)
);

