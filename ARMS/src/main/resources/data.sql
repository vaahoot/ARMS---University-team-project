INSERT INTO users (name, email, password_hash, permissions) VALUES
  (
    'Alice Johnson',
    'alice_johnson@gmail.com',
    '$2a$10$6V0wD6sIoIYTDxhlbz16bOup60LRcK5PdcJU7cjqBvfMAGzpobFDO',
    'WAITER'
  ),
  (
    'Bob Smith',
    'bob_smith@gmail.com',
    '$2a$10$TOBnRk1aVQ2zIj3AyJC2WuaT1G1vh9PeCA2zIdDPhtAqpvA4//Rbq',
    'WAITER'
  ),
  (
    'Charlie Davis',
    'charlie_davis@gmail.com',
    '$2a$10$13xHhmcd4X9eLevQtzssK.uuGL7i8lLOVnjIxHVECIdsEQTI/pfSS',
    'KITCHEN'
  ),
  (
    'Ethan Hunt',
    'ethan_hunt@gmail.com',
    '$2a$10$Lq0HxEqlTJxLPBzFLo3s3ONKLrO1NYTIfjRczHSFDdYjYDKV4fEo2',
    'KITCHEN'
  ),
  (
    'Diana Evans',
    'diana_evans@gmail.com',
    '$2a$10$qHNPOC15JKLC8wEukyvwMuCphMIbwfVtu18l1PY/H85NKg6n3I76S',
    'CUSTOMER'
  ),
  (
    'Fiona Gallagher',
    'fiona_gallagher@gmail.com',
    '$2a$10$bBojFsEN7TB6FqlpKjadZOeU0fv6VslqwtZbchXBY17dZMzf0/C5.',
    'CUSTOMER'
  ),
  (
    'Gordon Ramsay',
    'gordon_ramsay@gmail.com',
    '$2a$10$NRRo/2qNGfbKzaMvAsWNxuqqfiwrlPfRtGVh9PW6t9XVH2rsh79Uq',
    'ADMIN'
  ),
  (
    'Admin',
    'a@a.a',
    '$2a$10$rFrytCab.275KSBUNPZCc.eb6NV/rvDTrP2x0L2zjJksSj2XcM.zC',
    'ADMIN'
  ),
  (
    'Henry Ford',
    'henry_ford@gmail.com',
    '$2a$10$HXYjaMOE6Ehug40k0WKCxOLuwyi/tQSQCjOejChNhix90KEPnGR9u',
    'MANAGER'
  ),
  (
    'Isabella Moore',
    'isabella_moore@gmail.com',
    '$2a$10$/Yt69lEGeTojMIez6I4pFe4fULj3s/9WmayDL5ALDnFGsm7ZjLj.m',
    'MANAGER'
  );
  

INSERT INTO staff (user_id, is_working) VALUES
  (1, true),
  (2, true),
  (3, true),
  (4, false),
  (7, true),
  (9, true),
  (10, true);

INSERT INTO waiter (user_id) VALUES (1), (2);
INSERT INTO kitchen_staff (user_id) VALUES (3), (4);
INSERT INTO manager (user_id) VALUES (9), (10);

INSERT INTO menu_item (name, category, calories, price, available, prep_time) VALUES
  ('Garlic Bread', 'Starter', 210, 4.50, true, 5),
  ('Chicken Wings', 'Starter', 450, 8.99, true, 12),
  ('Classic Cheeseburger', 'Main', 850, 12.50, true, 15),
  ('Pepperoni Pizza', 'Main', 920, 13.00, true, 12),
  ('Chocolate Brownie', 'Dessert', 520, 5.50, true, 5),
  ('Bottled Water', 'Drink', 0, 1.99, true, 5);


INSERT INTO customer (user_id) VALUES (5), (6);
INSERT INTO restaurant_table (assigned_waiter_id) VALUES (1), (2);

INSERT INTO ingredient (name, unit, price_per_unit, stock_quantity, is_allergen, is_editable) VALUES
  ('Beef Patty', 'unit', 2.20, 50, false, true),
  ('Cheese Slice', 'unit', 1.30, 100, true, true),
  ('Pizza Dough', 'unit', 0.00, 30, true, false);

INSERT INTO allergen (name) VALUES ('Dairy'), ('Gluten'), ('Nuts');

INSERT INTO menu_item_ingredient (item_id, ingredient_id, quantity_required) VALUES 
  (3, 1, 1),
  (3, 2, 1);


INSERT INTO menu_item_allergen (item_id, allergen_id) VALUES 
-- Garlic Bread
(1, 1), -- Dairy
(1, 2), -- Gluten

-- Classic Cheeseburger
(3, 1), -- Dairy
(3, 2), -- Gluten

-- Pepperoni Pizza
(4, 1), -- Dairy
(4, 2), -- Gluten

-- Chocolate Brownie
(5, 1), -- Dairy
(5, 2), -- Gluten
(5, 3); -- Nuts


INSERT INTO alert (table_id, type) VALUES (1,'CALL_WAITER'),(2,'EMERGENCY'),(1,'ORDER_READY'),(1,'ORDER');
INSERT INTO alert (table_id, waiter_id, type) VALUES (1,2,'WAITER_ASSISTANCE');

