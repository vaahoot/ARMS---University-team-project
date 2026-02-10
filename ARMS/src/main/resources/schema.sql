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



CREATE TABLE dining_table(
        id SERIAL PRIMARY KEY
        -- waiter_id INT REFERENCES waiter(id)
);

CREATE TABLE customer (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255)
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

        FOREIGN KEY (table_id)
            REFERENCES dining_table(id),
        FOREIGN KEY (customer_id)
            REFERENCES customer(id)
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
      /* probably wont need */
);

CREATE TABLE waiter (

);

CREATE TABLE kitchen_staff (

);


CREATE TABLE alert (

);

