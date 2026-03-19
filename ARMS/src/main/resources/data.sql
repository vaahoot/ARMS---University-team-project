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
  );
  

INSERT INTO staff (user_id, is_working) VALUES
  (1, true),
  (2, false),
  (3, true),
  (4, false),
  (7, true);

INSERT INTO waiter (user_id) VALUES (1), (2);
INSERT INTO kitchen_staff (user_id) VALUES (3), (4);

INSERT INTO menu_item (name, category, calories, price, available, prep_time) VALUES
  ('Garlic Bread', 'Starter', 210, 4.50, true, 5),
  ('Chicken Wings', 'Starter', 450, 8.99, true, 12),
  ('Classic Cheeseburger', 'Main', 850, 12.50, true, 15),
  ('Pepperoni Pizza', 'Main', 920, 13.00, true, 12),
  ('Chocolate Brownie', 'Dessert', 520, 5.50, true, 5),
  ('Bottled Water', 'Drink', 0, 1.99, true, 5);


INSERT INTO customer (user_id) VALUES (5), (6);
INSERT INTO restaurant_table (assigned_waiter_id) VALUES (1), (2);

INSERT INTO ingredient (name, unit, stock_quantity, is_allergen) VALUES
  ('Beef Patty', 'unit', 50, false),
  ('Cheese Slice', 'unit', 100, true),
  ('Pizza Dough', 'unit', 30, true);

INSERT INTO allergen (name) VALUES ('Dairy'), ('Gluten'), ('Nuts');

INSERT INTO menu_item_ingredient (item_id, ingredient_id, quantity_required) VALUES 
  (3, 1, 1),
  (3, 2, 1);


INSERT INTO menu_item_allergen (item_id, allergen_id) VALUES (3, 1);

<<<<<<< HEAD
INSERT INTO restaurant_order (id, customer_id, table_id, waiter_id, status, created_at) VALUES
(1, 5, 1, 1, 'PENDING', '2026-03-19 09:00:00'),
(2, 6, 2, 1, 'PENDING', '2026-03-19 08:47:00'),
(3, 5, 1, 2, 'SENT',    '2026-03-19 09:15:00'),
(4, 6, 2, 2, 'SENT',    '2026-03-19 08:45:00');

INSERT INTO order_item (order_id, item_id, quantity) VALUES
(1, 3, 1), (1, 6, 2),
(2, 2, 1), (2, 4, 1), (2, 5, 1),
(3, 1, 2), (3, 6, 1),
(4, 3, 1), (4, 2, 2);
=======
INSERT INTO alert (id, table_id, waiter_id, type) VALUES (1,1,1,'CALL_WAITER');
>>>>>>> main
