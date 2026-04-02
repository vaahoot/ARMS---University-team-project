\# ARMS – Restaurant Management System



\## 1. Project Overview

ARMS is a restaurant management system developed as a part of a team software engineering project. The system was designed to support both customers and restaurant staff by providing features for menu browsing, basket management, checkout, order tracking, and staff-side restaurant tools.



The project was built using a Java Spring Boot backend with a static HTML, CSS, and JavaScript frontend. This setup allowed us to keep the application in a single project while still separating the user interface from the backend logic and data handling, and also combined database-backed data with an interactive and intuitive user interface to simulate the key parts of a real restaurant ordering and management workflow.







\## 2. Key Features

The system includes a range of customer and staff features, including:

* User login and registration
* Role-based access control for different types of users: Customer, Staff (Waiter, Manager, Admin)
* Menu browsing with item details and filtering
* Basket management
* Checkout and secure payment integration with Stripe
* Customer order progress tracking
* Staff functionality for waiters, managers and administrators

  * Alert handling
  * Manager and Admin pages for staff-side functionality

    * Staff registration
    * Manager analytics







\## 3. Technologies Used

\### Backend

* \*\*Java 17\*\* – language used for the main backend logic
* \*\*Spring Boot\*\* – used to run the application and connect the frontend and backend
* \*\*Spring Data JPA\*\* – used for database persistence and repository management
* \*\*Spring Data REST\*\* – used to expose default REST endpoints for entities
* \*\*Spring Security\*\* – used for authentication and security configuration
* \*\*Maven\*\* – used for dependency management, build lifecycle, testing, and code quality



\### Frontend

* \*\*HTML\*\* – used to structure the frontend pages
* \*\*CSS\*\* – used for styling and layout
* \*\*JavaScript\*\* – used for client-side interactivity and API communication using the Fetch API with backend endpoints



\### Database

* \*\*H2 in-memory database\*\* – used for development and testing
* \*\*PostgreSQL dialect\*\* – used for SQL compatibility and familiarity



\### Other Tools and Libraries

* \*\*Swagger UI\*\* – used for endpoint testing and API inspection
* \*\*BCrypt\*\* – used for password hashing
* \*\*Stripe API\*\* – used for secure payment processing







\## 4. System Architecture

ARMS follows a client-server style structure within a single Spring Boot project:

* The \*\*frontend\*\* is made up of static HTML, CSS and JavaScript files
* The \*\*backend\*\* is responsible for business logic, security, API endpoints and data access, and built in Java using Spring Boot
* \*\*Controllers\*\* handle requests for features such as users, orders, payments, managers and waiters
* \*\* JPA Entities\*\* model the restaurant domain, including users, menu items, orders, ingredients, alerts and tables
* \*\*Repositories\*\* provide access to the database through Spring Data JPA



This structure made it easier to divide work across the team while keeping the application organised.







\## 5. Project Structure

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

│   │           └── \*.html

│   └── test/

│       └── java/







\## 6. Setup and Installation

\### Prerequisites

Before running the project, ensure you have Java17 and Maven.



\### Running the application

1. Clone the repository
2. Open the project folder
3. Run the application with Maven: mvn spring-boot:run



The application runs on http://localhost:2810





\## 7. Usage

\- How a customer uses the system

\- How staff use the system

\- Main pages





\## 8. Testing / Development Tools

The project provides useful development tools:

* Swagger UI: http://localhost:2810/swagger-ui.html
* H2 console??



Tests can be run with ```mvn test```



The project also uses Maven plugins for code quality and reporting including:

* Checkstyle
* SpotBugs
* JaCoCo
* Javadoc generation





\## 9. Team Contributions

\- Each team member’s main responsibilities





\## 10. Known Limitations

Some areas of the project could be further improved such as:

* stronger server side validation in some workflows
* more extensive integration testing





\## 11. Future Improvements 

Possible future extensions include:

* Improve frontend responsiveness
* more advanced reporting and analytics for managers
* stronger backend validation and authorisation
* improved user experience and accessibility taken into account

  * imploying





\## 12. Documentation

For more detailed information about the client-side implementation, see \[FRONTEND.md](FRONTEND.md).





