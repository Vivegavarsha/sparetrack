# SpareTrack

### Full-Stack Laboratory Asset and Inventory Management System

SpareTrack is a full-stack web application designed to simplify laboratory inventory management, component allocation, student borrowing, returns, and overdue tracking through a centralized digital platform.

The application provides separate administrator and student dashboards with role-based authentication, real-time inventory updates, and transaction history.

---

## Problem Statement

Traditional laboratory inventory management often relies on manual registers and spreadsheets, resulting in:

- Inaccurate inventory records
- Difficulty tracking borrowed components
- Delayed component returns
- Lack of centralized student records
- Inefficient transaction management

SpareTrack addresses these challenges by digitizing laboratory operations and providing a centralized platform for asset management.

---

## 🚀 Live Deployment

SpareTrack is successfully deployed and accessible through the cloud.

| Service                                                          | Platform                  | Status    |
| ---------------------------------------------------------------- | ------------------------- | --------- |
| [Live Application](https://sparetrack-frontend.onrender.com)     | Render Static Site        | Live      |
| [Backend REST API](https://sparetrack-backend-yy3j.onrender.com) | Render Docker Web Service | Live      |
| PostgreSQL Database                                              | Aiven Cloud               | Connected |

### Deployment Highlights

- Production frontend hosted on Render.
- Spring Boot backend containerized using Docker.
- Cloud-hosted PostgreSQL database through Aiven.
- Environment-based configuration for sensitive credentials.
- Restricted CORS configuration.
- Custom-header CSRF mitigation.
- HTTPS-based API communication.
- End-to-end functional testing.

> Note: The backend uses a free Render instance. Initial requests after inactivity may take 50–60 seconds or longer.

Authentication is required to access the application dashboards. Login credentials are not publicly shared.

## Key Features

### Administrator Portal

- Interactive dashboard with inventory statistics
- Component inventory management
- Student registration and account creation
- Component allocation to students
- Return management
- Automatic stock updates
- Overdue component tracking
- Overdue priority classification
- Transaction history
- Search and filtering
- CSV report export

### Student Portal

- Secure student login
- Personalized student dashboard
- Browse available laboratory components
- View active borrowings
- Track upcoming return deadlines
- View overdue components
- Access personal borrowing history

### Security and Data Integrity

- Spring Security authentication
- Role-based access control (ADMIN and STUDENT)
- BCrypt password hashing
- Environment-based database configuration
- Server-side input validation
- Duplicate record prevention
- Transactional database operations
- Insufficient stock prevention
- Duplicate return prevention

---

## Technology Stack

| Layer                 | Technologies                  |
| --------------------- | ----------------------------- |
| Frontend              | React.js, Vite                |
| Styling               | CSS3, Lucide React            |
| Backend               | Java 21, Spring Boot          |
| Database              | PostgreSQL                    |
| Database Access       | Spring JDBC, JdbcTemplate     |
| Security              | Spring Security, BCrypt, RBAC |
| API Communication     | REST APIs, Axios              |
| Cloud Database        | Aiven PostgreSQL              |
| Build Tools           | Maven, npm                    |
| API Testing           | Postman                       |
| Version Control       | Git, GitHub                   |
| Containerization      | Docker                        |
| Container Environment | Docker Desktop, WSL 2         |
| Backend Hosting       | Render Docker Web Service     |
| Frontend Hosting      | Render Static Site            |
| Configuration         | Environment Variables         |

---

#

## System Architecture

```text
        Administrator / Student
                  |
                  v
          React.js Frontend
          Render Static Site
                  |
                  | HTTPS / REST APIs / Axios
                  v
       Spring Boot Backend (Java 21)
        Docker Container on Render
                  |
                  v
           Spring Security
      Authentication / Authorization
        RBAC / CORS / CSRF Mitigation
                  |
                  v
           REST Controllers
                  |
                  v
           Repository Layer
        Transactional Operations
                  |
                  v
       Spring JDBC / JdbcTemplate
                  |
                  | JDBC / SSL
                  v
        PostgreSQL Cloud Database
              Aiven Cloud
```

## Architectural Highlights

- Separation of frontend, backend, and database layers.
- Centralized REST API communication.
- Role-based endpoint authorization.
- Transactional inventory allocation and return operations.
- Environment-driven deployment configuration.
- Containerized backend for consistent deployment.
- Independently hosted frontend and backend services.

---

## Database Design

The application uses a relational database consisting of four primary tables.

| Table      | Description                                       |
| ---------- | ------------------------------------------------- |
| components | Stores component details and inventory quantities |
| students   | Stores student names and registration numbers     |
| issues     | Stores borrowing, due date and return records     |
| users      | Stores authentication credentials and user roles  |

### Database Relationships

- A student can have multiple borrowing transactions.
- A component can appear in multiple borrowing transactions.
- Each borrowing transaction references a student and a component.
- A student login account is associated with a student record.

Primary keys, foreign keys, unique constraints, and quantity validation help maintain database integrity.

---

## Application Workflow

1. Administrator logs into the application.
2. Administrator adds laboratory components.
3. Administrator registers students and creates login accounts.
4. Administrator issues available components to students.
5. Available inventory quantity is automatically reduced.
6. Students log in to view their borrowing records.
7. The system identifies overdue components based on due dates.
8. Administrator processes component returns.
9. Available inventory quantity is automatically restored.
10. Transactions remain accessible through the history module.

---

## REST API Endpoints

| Method | Endpoint            | Description                         | Access          |
| ------ | ------------------- | ----------------------------------- | --------------- |
| GET    | /auth/me            | Verify authenticated user           | Authenticated   |
| GET    | /components         | List available inventory            | Admin / Student |
| POST   | /components         | Add a component                     | Admin           |
| GET    | /students           | List registered students            | Admin           |
| POST   | /students           | Register student and create account | Admin           |
| GET    | /issues             | Retrieve borrowing transactions     | Admin           |
| POST   | /issues             | Issue components                    | Admin           |
| POST   | /issues/{id}/return | Process component return            | Admin           |
| GET    | /issues/overdue     | Retrieve overdue transactions       | Admin           |
| GET    | /student/issues     | Retrieve personal borrowing records | Student         |

---

## Project Structure

```text
sparetrack/
|
|-- sparetrack-frontend/
|   |-- public/
|   |-- src/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- App.jsx
|   |   |-- App.css
|   |   |-- config.js
|   |   |-- main.jsx
|   |-- package.json
|   |-- vite.config.js
|
|-- sparetrack-spring/
|   |-- src/
|   |   |-- main/
|   |       |-- java/
|   |       |   |-- com/sparetrack/
|   |       |-- resources/
|   |           |-- application.properties
|   |           |-- schema.sql
|   |-- pom.xml
|
|-- screenshots/
|-- .gitignore
|-- README.md
````

---

## Getting Started

### Prerequisites

- Java Development Kit (JDK 21)
- Apache Maven
- Node.js and npm
- PostgreSQL database
- Git
- VS Code or IntelliJ IDEA

### 1. Clone the Repository

```bash
git clone https://github.com/Vivegavarsha/sparetrack.git
cd sparetrack
```

### 2. Configure the Database

Create a PostgreSQL database locally or through Aiven.

Obtain the database host, port, database name, username and password.

### 3. Configure Backend Environment Variables

Open PowerShell inside the backend directory.

```powershell
cd sparetrack-spring
```

Set the required environment variables.

```powershell
$env:DB_URL="jdbc:postgresql://HOST:PORT/DATABASE?sslmode=require"
$env:DB_USER="YOUR_DATABASE_USERNAME"
$env:DB_PASSWORD="YOUR_DATABASE_PASSWORD"
$env:ADMIN_PASSWORD="YOUR_ADMIN_PASSWORD"
$env:STUDENT_PASSWORD="YOUR_INITIAL_STUDENT_PASSWORD"
```

Replace the placeholders with your own configuration.

Never commit actual credentials to GitHub.

### 4. Run the Backend

```bash
mvn clean package -DskipTests
mvn spring-boot:run
```

The backend runs at:

```text
http://localhost:8080
```

Database tables are initialized automatically using the configured SQL schema.

### 5. Run the Frontend

Open another terminal from the repository root.

```bash
cd sparetrack-frontend
npm install
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

### 6. Access the Application

Administrator:

- Username: admin
- Password: Configured administrator password

Student:

- Username: Registered student roll number
- Password: Password assigned during registration

Initial account environment variables are used for account initialization and do not automatically reset existing account passwords.

---

## Application Screenshots

### 1. Login Page

Secure authentication interface for administrators and students.

![Login Page](screenshots/login.png)

### 2. Administrator Dashboard

Centralized overview of laboratory inventory, registered students, borrowing statistics and recent transactions.

![Admin Dashboard](screenshots/admin-dashboard.png)

### 3. Component Inventory

Manage laboratory components, available stock and inventory quantities.

![Component Inventory](screenshots/inventory.png)

### 4. Student Management

Register students, create login accounts and monitor borrowing status.

![Student Management](screenshots/students.png)

### 5. Issue Assets

Allocate laboratory components to registered students with quantity and due date validation.

![Issue Assets](screenshots/issue-assets.png)

### 6. Return Management

Process component returns and automatically restore available inventory.

![Return Management](screenshots/returns.png)

### 7. Overdue Management

Identify overdue components and prioritize pending returns.

![Overdue Management](screenshots/overdue.png)

### 8. Transaction History

View borrowing and return records with filtering and CSV export functionality.

![Transaction History](screenshots/history.png)

### 9. Student Dashboard

Personalized student workspace for browsing components and monitoring borrowing records.

![Student Dashboard](screenshots/student-dashboard.png)

---

## Testing and Validation

The application has undergone manual API and functional testing using Postman and the React user interface.

Testing scenarios include:

- Administrator authentication
- Student authentication
- Component creation
- Duplicate component validation
- Student registration
- Student account creation
- Component allocation
- Insufficient inventory validation
- Inventory quantity updates
- Component returns
- Overdue transaction retrieval
- Role-based endpoint access
- Student borrowing history

Automated unit and integration testing are planned as future improvements.

---

## Deployment Status

| Component                        | Status      |
| -------------------------------- | ----------- |
| Backend Development              | Completed   |
| Frontend Development             | Completed   |
| Cloud Database Integration       | Completed   |
| Authentication and Authorization | Implemented |
| Manual Functional Testing        | Performed   |
| GitHub Repository                | Completed   |
| Documentation                    | Completed   |
| Backend Cloud Deployment         | Pending     |
| Frontend Cloud Deployment        | Pending     |

Live application links will be added after deployment and verification.

---

## Future Enhancements

- Email notifications for upcoming and overdue returns
- QR code and barcode-based component tracking
- Student component reservation requests
- Advanced inventory analytics
- AI-assisted inventory demand forecasting
- Automated unit and integration testing
- Password reset functionality
- CI/CD pipeline using GitHub Actions
- Production security hardening

---

## Learning Outcomes

This project demonstrates practical experience in:

- Java full-stack application development
- RESTful API design and implementation
- Relational database design
- SQL queries and database transactions
- Authentication and role-based authorization
- React component-based architecture
- Frontend and backend integration
- Exception handling and input validation
- API testing and debugging
- Git-based version control
- Cloud database connectivity

---

## Author

**Vivega Varsha L**

B.E. Electronics and Communication Engineering

Java | Spring Boot | React.js | SQL | Full-Stack Development

GitHub: https://github.com/Vivegavarsha

---

## Acknowledgements

Developed as an independent full-stack software engineering project to demonstrate practical application development, database management, security, and real-world problem-solving skills.
