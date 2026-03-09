INSERT INTO users (name, permissions) VALUES
('Alice Johnson', 'WAITER'),
('Bob Smith', 'WAITER'),
('Charlie Davis', 'KITCHEN'),
('Diana Evans', 'CUSTOMER');

INSERT INTO staff (user_id, is_working) VALUES
(1, true),
(2, false),
(3, true);

INSERT INTO waiter (user_id) VALUES (1), (2);
INSERT INTO kitchen_staff (user_id) VALUES (3);

INSERT INTO menu_item (name, category, calories, price, available, prep_time) VALUES
('Garlic Bread', 'Starter', 210, 4.50, true, 5),
('Chicken Wings', 'Starter', 450, 8.99, true, 12),
('Classic Cheeseburger', 'Main', 850, 12.50, true, 15),
('Pepperoni Pizza', 'Main', 920, 13.00, true, 12),
('Chocolate Brownie', 'Dessert', 520, 5.50, true, 5),
('Bottled Water', 'Drink', 0, 1.99, true, 5);


INSERT INTO customer (user_id) VALUES (4);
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
