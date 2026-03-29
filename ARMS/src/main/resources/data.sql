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
  ('Tiramisu', 'Dessert', 1100, 13.00, true, 15),
  ('Apple Pie', 'Dessert', 2200, 11.20, true, 15),

  ('Bottled Water', 'Drink', 350, 1.10, true, 5),
  ('Orange Juice', 'Drink', 350, 2.50, true, 5),
  ('Apple Juice', 'Drink', 350, 2.50, true, 5),
  ('Fanta Orange', 'Drink', 560, 2.50, true, 5);


INSERT INTO customer (user_id) VALUES (5), (6);
INSERT INTO restaurant_table (assigned_waiter_id) VALUES (1), (2);

INSERT INTO ingredient (name, unit, price_per_unit, quantity, stock_quantity, is_allergen, is_editable) VALUES
  ('Beef Patty', 'unit', 2.20, 1, 50, false, true),
  ('Cheese Slice', 'unit', 1.30, 1, 100, true, true),

  ('Peanuts', 'unit', 1.50, 0, 50, true, true),

  ('Pizza Dough', 'unit', 0.00, 1, 30, true, false),
  ('Pepperoni', 'unit', 1.80, 1, 30, false, true),
  ('Sausage', 'unit', 1.80, 0, 30, false, true),
  ('Pineapple', 'unit', 2.00, 0, 30, true, true),
  ('Olives', 'unit', 1.80, 0, 30, true, true),
  ('Motzarella', 'unit', 2.20, 0, 60, true, true),

  ('Ice', 'unit', 0.50, 1, 30, false, true),
  ('Lemon', 'unit', 0.80, 0, 70, true, true),

  ('Strawberry', 'unit', 2.00, 0, 25, false, true),

  ('Sesame Seeds', 'unit', 0.50, 1, 30, false, true),
  ('Garlic', 'unit', 1.20, 1, 40, true, true);


INSERT INTO allergen (name) VALUES ('Dairy'), ('Gluten'), ('Nuts');

INSERT INTO menu_item_ingredient (item_id, ingredient_id, quantity_required) VALUES 
  (3, 1, 1), --Burger
  (3, 2, 1),
  (3, 13, 1),

  (8, 10, 0), --Drinks
  (8, 11, 0),

  (9, 10, 0),
  (9, 11, 0),

  (10, 10, 0),
  (10, 11, 0),

  (2, 13, 0), --Chicken
  (1, 14, 1), --Garlic bread

  (5, 3, 0), --Brownie
  (6, 12, 0), --Tiramisu
  (6, 3, 0),

  (4, 5, 0),  --Pizza
  (4, 6, 0),
  (4, 7, 0),
  (4, 8, 0),
  (4, 9, 0);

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

/* test data, leave in incase for testing, but otherwise keep them off
INSERT INTO alert (table_id, type) VALUES (1,'CALL_WAITER'),(2,'EMERGENCY'),(1,'ORDER_READY'),(1,'ORDER');
INSERT INTO alert (table_id, waiter_id, type) VALUES (1,2,'WAITER_ASSISTANCE');
*/
