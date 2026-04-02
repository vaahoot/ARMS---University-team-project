# ARMS – Restaurant Management System

## 1. Project Overview
ARMS is a restaurant management system developed as part of a team software engineering project. The system was designed to support both customers and restaurant staff by providing features for menu browsing, basket management, checkout, order tracking, and staff-side restaurant tools.

The project was built using a Java Spring Boot backend with a static HTML, CSS, and JavaScript frontend. This setup allowed us to keep the application in a single project while still separating the user interface from the backend logic and data handling, and also combined database-backed data with an interactive and intuitive user interface to simulate the key parts of a real restaurant ordering and management workflow.



## 2. Key Features
The system includes a range of customer and staff features, including:
- User login and registration
- Role-based access control for different types of users: Customer, Waiter, Manager, and Admin
- Menu browsing with item details and filtering
- Basket management
- Checkout and secure payment integration with Stripe
- Customer order progress tracking
- Staff registration
- Alert handling
- Manager analytics
- Staff side pages for waiters, managers, and admin



## 3. Technologies Used
### Backend
- **Java 17** – language used for the main backend logic
- **Spring Boot** – used to run the application and connect the frontend and backend
- **Spring Data JPA** – used for database persistence and repository management
- **Spring Data REST** – used to expose default REST endpoints for entities
- **Spring Security** – used for authentication and security configuration
- **Maven** – used for dependency management, build lifecycle, testing, and code quality

### Frontend
- **HTML** – used to structure the frontend pages
- **CSS** – used for styling and layout
- **JavaScript** – used for client-side interactivity and API communication using the Fetch API with backend endpoints

### Database
- **H2 in-memory database** – used for development and testing
- **PostgreSQL dialect** – used for SQL compatibility and familiarity

### Other Tools and Libraries
- **Swagger UI** – used for endpoint testing and API inspection
- **BCrypt** – used for password hashing
- **Stripe API** – used for secure payment processing



## 4. System Architecture
ARMS follows a client-server style structure within a single Spring Boot project:
- The **frontend** is made up of static HTML, CSS and JavaScript files
- The **backend** is responsible for business logic, security, API endpoints and data access, and built in Java using Spring Boot
- **Controllers** handle requests for features such as users, orders, payments, managers and waiters
- **JPA Entities** model the restaurant domain, including users, menu items, orders, ingredients, alerts and tables
- **Repositories** provide access to the database through Spring Data JPA

This structure made it easier to divide work across the team while keeping the application organised.



## 5. Project Structure
ARMS/
├── pom.xml
├── src/
│   ├── main/
│   │   ├── java/uk/ac/rhul/cs2810/
│   │   │   ├── arms/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── exception/
│   │   │   ├── model/
│   │   │   ├── repository/
│   │   │   └── service/
│   │   └── resources/
│   │       ├── application.properties
│   │       ├── schema.sql
│   │       ├── data.sql
│   │       └── static/
│   │           ├── css/
│   │           ├── js/
│   │           ├── assets/
│   │           └── *.html
│   └── test/
│       └── java/



## 6. Setup and Installation
### Prerequisites
Before running the project, ensure you have Java 17 and Maven.

### Running the application
- Clone the repository
- Open the project folder
- To test that stripe payments run correctly please read `STRIPE_KEY_README.txt`
- Finally, run the application with Maven: `mvn spring-boot:run`

The application runs on http://localhost:2810

### Logins
All the logins can be found below:

Waiters:
alice_johnson@gmail.com
alice_johnson

bob_smith@gmail.com
bob_smith


Kitchen Staff:
charlie_davis@gmail.com
charlie_davis

ethan_hunt@gmail.com
ethan_hunt


Customer:
diana_evans@gmail.com
diana_evans

fiona_gallagher@gmail.com
fiona_gallagher


Admin:
gordon_ramsay@gmail.com
gordon_ramsay

a@a.a
admin


Manager:
henry_ford@gmail.com
henry_ford

isabella_moore@gmail.com
isabella_moore


## 7. Usage
### Customer Workflow
Customers can use the system to browse the menu, view item details, apply filters, add items to their basket, edit item selections, and proceed through checkout. After payment, customers can track the progress of their order through the order progress page.

### Staff workflow
Staff users can log in with role-based access depending on their permissions:
- **Waiters** can manage waiter-related restaurant tasks, view alerts, and monitor assigned functionality through the waiter pages.
- **Managers** can access manager tools and analytics features.
- **Administrators** can access admin functionality and manage higher-level system operations.
- **Kitchen staff** can use the kitchen order confirmation interface to view and process orders.

### Main pages
Some of the main pages in the system include:
- `index.html` – landing page
- `menu.html` – customer menu page
- `checkout.html` – checkout page
- `success.html` and `cancel.html` – payment result pages
- `orderprogressc.html` – customer order tracking page
- `waiter.html` – waiter page
- `waiteroverview.html` – waiter overview page
- `waiteralert.html` – waiter alert page
- `manager.html` – manager page
- `manager-dashboard.html` – manager dashboard
- `admin.html` – admin page
- `kconfirmorder.html` – kitchen confirmation/order page

## 8. Testing Tools
Tests can be run with `mvn compile test checkstyle:check spotbugs:check verify site`

The project also uses Maven plugins for code quality and reporting including:
- Checkstyle
- SpotBugs
- JaCoCo
- Javadoc generation
- JSdoc generation

A development tool is also available through the Swagger UI: `http://localhost:2810/swagger-ui.html`



## 9. Security
Security is an important part of the system because it includes user accounts and payment handling. Security-related features include:
- password hashing using BCrypt
- authentication and access control through Spring Security
- role-based permissions for different users
- payment handling through Stripe rather than storing payment data in our system



## 10. Team Contributions
This project was developed as a team! Each member contributed to different parts of the system, including frontend development, backend logic, testing, security, and integration.

Here is what each of our team members accomplished:
### Bartosz Gora
- Created `AlertType`, `AlertCleanUpService`, `Waiter`, `WaiterController`, `WaiterRepository` including entity mappings, integration with User, and all associated tests
- Created initial versions of `KitchenStaff` and associated tests
- Created tests for `OrderItemId`, `BasketItem`, User
- Rewrote tests for `Customer`, following changes to User
- Updated tests for `RestaurantTable`, `Order`, `OrderItem`, `Alert`
- Added significantly to `AlertController`, and expanded its endpoints
- Updated `AlertRepository` to a JPA repository
- Modified `Alert` and `schema.sql` to support alert-related changes
- Modified `schema.sql` to support waiter functionality
- Modified `BasketItem` getters, setters, Javadoc
- Reused `SecurityConfig` and `RestConfig` from CW2
- Created .gitignore and CI pipeline
- Created `waiteroverview.html/css/js`
- Rewrote `waiteralert.js`
- Significantly modified `waiteralert.css/html`
- Modified `callwaiter` button and its related logic and endpoints

### Daniel MacLeod
- Developed the full `manager` functionality across both frontend and backend
- Implemented all related manager user stories 
- Created the SQL database and `data.sql` to populate it
- Contributed to the `order` class
- Contributed to the `Alert` entities

### Finley Pedzinski
- Added `menuitem` images
- Contributed to the `customer` class
- Contributed to the `order` class (not tests)
- Created the `orderItem` class
- Developed the navigation bar
- Developed the full order process system, including basket, checkout, and edit functionality across backend and frontend 
- Connected `order`, `orderitem`, `customer` and `table` as entities
- Created endpoints for `order`, `orderitem`, `menuitem` and `alert`
- Developed the `Ingredient` backend class and its test
- `Ingredient` backend class connection to database
- Added the SQL definition for ingredients
- Developed the Refund system, excluding endpoints

### Juno Ferraro (Anastasia.Ferraro.2024@live.rhul.ac.uk)
- Created the `customer` class
- Created tests for: `menuItem`, `menu`, `staff`, `allergen`, `dietaryTag`, `customer`, `alert`, and `order`
- Developed the menu detail box across backend and frontend
- Developed the menu filter button across frontend and backend
- Assigned each menu item its tags needed for allergen and food type
- Updated menu viewing so it can be accessed without logging in
- Developed the Recommendation popup across frontend and backend
- Optimised basket functionality
- Fixed the order progress bar, and updated `orderprogressc` logic
- Fixed reset button in the waiter panel, and added an undo button function

### Jon Thompson
- Developed `korderconfirmation`
- Developed `kitchenstaff`
- Implemented the exception classes

### Karisma Parihar
- Developed the login and initial registration form
- Set up the Home page setup universal background 
- Created the initial header setup and navigation buttons
- Developed the Waiter alerts frontend
- Contributed to the initial Kitchen confirm order front end kitchen UI structure
- Contributed to the Order progress track order page pipeline frontend 
- Developed the About Us page and footer content

### Malikah Jivraj
- Developed the customer menu and the waiter menu
- Implemented the kitchen staff waiting time to update in real time
- Updated CSS constantly on the menu and waiter menu
- Created the initial add to cart button
- Updated the order place times to work in real time
- Created the initial availability toggles on the waiter menu and sync buttons
- Connected the waiter alerts and the kitchen staff alerts

### Volodymyr Vakhotskyi
- Developed the `Menu`, `MenuItem` and `User` classes
- Created entity definitions for `MenuItem` and `User`
- Contributed to several database tables in `schema.sql`, including `menu_item`, `restaurant_table`, `user`, `customer`, `restaurant_order`, and `order_item`
- Connected `menu.html` to the backend to list the menu items
- Added `MenuItem` images
- Developed the universal header to be used across the website
- Developed `UserController` with `/register`, `/login` endpoints and connected the related frontend forms
- Implemented password encryption during registration
- Developed login functionality and user role checks
- Developed the full payment process, including the Stripe API integration, and the `cancel.html`, and `success.html` pages
- Developed the refund endpoint
- Developed the admin control panel



## 11. Known Limitations
Some areas of the project could be further improved such as:
- Stronger server side validation in some workflows
- More extensive integration testing


## 12. Future Improvements 
Possible future extensions include:
- Improve frontend responsiveness, particularly for mobile users
- More advanced reporting and analytics for managers
- Stronger backend validation and authorisation
- Improved user experience and accessibility
- Improved typography for disabled users, contrast, and visual clarity options


## 13. Documentation
Technical documentation is included in the final submission as generated Javadoc and JSDoc output:
- **Backend documentation (Javadoc):** `site/`
- **Frontend documentation (JSDoc):** `out/`
  - This documentation can also be generated using: `jsdoc -c jsdoc.json`

Additonally, Open the `index.html` file inside each folder to browse the documentation.