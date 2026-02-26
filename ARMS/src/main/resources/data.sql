INSERT INTO menu_item (name, category, calories, price, available, prep_time) VALUES
('Garlic Bread', 'Starter', 210, 4.50, true, 5),
('Chicken Wings', 'Starter', 450, 8.99, true, 12),
('Mozzarella Sticks', 'Starter', 380, 6.50, true, 8),

('Classic Cheeseburger', 'Main', 850, 12.50, true, 15),
('Pepperoni Pizza', 'Main', 920, 13.00, true, 12),
('Fish and Chips', 'Main', 750, 14.50, true, 15),
('Grilled Chicken Salad', 'Main', 420, 11.50, true, 10),

('Chocolate Brownie', 'Dessert', 520, 5.50, true, 5),
('Ice Cream Scoop', 'Dessert', 210, 3.00, true, 2),
('Apple Pie', 'Dessert', 410, 6.00, false, 5),

('Coca Cola', 'Drink', 140, 2.50, true, 1),
('Orange Juice', 'Drink', 110, 3.00, false, 1),
('Bottled Water', 'Drink', 0, 1.50, true, 1);

INSERT INTO ingredient (name, stock_quantity, is_allergen) VALUES
('Flour', 100.00, false),
('Sugar', 50.00, false),
('Salt', 20.00, false),
('Butter', 30.00, false),
('Eggs', 200.00, true),
('Milk', 150.00, true),
('Chicken', 80.00, false),
('Beef', 60.00, false),
('Fish', 40.00, true),
('Cheese', 70.00, true),
('Tomatoes', 90.00, false),
('Lettuce', 120.00, false);

INSERT INTO allergen (name) VALUES
('Gluten'),
('Dairy'),
('Eggs'),
('Fish'),
('Peanuts'),
('Tree Nuts'),
('Soy'),
('Shellfish');

INSERT INTO dietary_tag (name) VALUES
('Vegetarian'),
('Vegan'),
('Gluten-Free'),
('Dairy-Free'),
('Nut-Free'),
('Low-Carb'),
('Low-Calorie');

INSERT INTO staff (name, role) VALUES
('Alice Johnson', 'Waiter'),
('Bob Smith', 'Waiter'),
('Charlie Davis', 'Kitchen Staff'),
('Diana Evans', 'Kitchen Staff');

INSERT INTO waiter (staff_id) VALUES
(1),
(2);

INSERT INTO kitchen_staff (staff_id) VALUES
(3),
(4);