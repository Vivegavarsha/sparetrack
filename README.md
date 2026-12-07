# SpareTrack

### Laboratory Inventory & Asset Management System

**Every component. Every movement. In control.**

SpareTrack is a full-stack web application designed to streamline laboratory inventory management, component allocation, student borrowing and asset tracking through a centralized digital workspace.

## Problem Statement

Educational laboratories often rely on manual registers and spreadsheets to manage electronic components. This can lead to inventory discrepancies, misplaced equipment, delayed returns and inefficient tracking.

SpareTrack addresses these challenges through centralized inventory management, automated stock updates and role-based access.

## Key Features

### Administrator Workspace

- Interactive dashboard with inventory statistics
- Component inventory management
- Student registration and automatic account creation
- Component issuing with stock validation
- Return management with automatic stock restoration
- Overdue tracking and priority classification
- Transaction history with search and filters
- CSV report export

### Student Workspace

- Secure student authentication
- Personal borrowing dashboard
- Component availability browsing
- Active borrowing records
- Upcoming return deadlines
- Personal transaction history

## Technology Stack

| Layer           | Technologies                    |
| --------------- | ------------------------------- |
| Frontend        | React.js, Vite, JavaScript, CSS |
| Backend         | Java 21, Spring Boot            |
| Database        | PostgreSQL, Aiven Cloud         |
| Database Access | Spring JDBC, JdbcTemplate       |
| Security        | Spring Security, BCrypt         |
| API             | RESTful APIs                    |
| Build Tools     | Maven, npm                      |
| API Testing     | Postman                         |
| Version Control | Git, GitHub                     |

## System Architecture

React Frontend
|
v
Spring Boot REST APIs
|
v
Spring Security & Business Logic
|
v
Spring JDBC
|
v
PostgreSQL Cloud Database

## Database Design

The application uses four primary relational tables:

- components
- students
- issues
- users

Foreign key relationships and database constraints maintain data integrity.

## Core Business Logic

- Prevents issuing components beyond available stock.
- Automatically updates inventory after issue and return operations.
- Prevents duplicate component returns.
- Identifies overdue borrowing records.
- Creates student profiles and login accounts transactionally.
- Restricts students to their own borrowing records.

## Security

- Role-based access control for administrators and students.
- BCrypt password hashing.
- Server-side authorization and input validation.
- Environment-based database configuration.
- Transactional inventory operations.

## Project Structure

    sparetrack/
    ├── sparetrack-frontend/
    │   ├── src/
    │   │   ├── pages/
    │   │   └── services/
    │   └── package.json
    ├── sparetrack-spring/
    │   ├── src/main/java/
    │   ├── src/main/resources/
    │   └── pom.xml
    └── .gitignore

## Running Locally

### Prerequisites

- Java 21
- Maven
- Node.js and npm
- PostgreSQL database

### Backend

Configure the following environment variables:

- DB_URL
- DB_USER
- DB_PASSWORD
- ADMIN_PASSWORD
- STUDENT_PASSWORD

Navigate to the backend directory:

    cd sparetrack-spring
    mvn spring-boot:run

Backend runs on http://localhost:8080

### Frontend

Open a separate terminal:

    cd sparetrack-frontend
    npm install
    npm run dev

Frontend runs on http://localhost:5173

## Testing

The application has been manually tested for:

- Administrator and student authentication
- Student account creation
- Component registration
- Inventory allocation
- Insufficient stock validation
- Component returns
- Stock restoration
- Student-specific transaction visibility
- Transaction history and CSV export

## Future Enhancements

- Automated email reminders
- QR and barcode-based asset tracking
- Predictive inventory analytics
- Password reset functionality
- Automated integration testing

## Project Status

Core functionality implemented and manually tested.

Cloud deployment and production security hardening are in progress.

## Application Screenshots

### Login Page

![Login Page](screenshots/login.png)

### Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

### Inventory Management

![Inventory Management](screenshots/inventory.png)

### Student Management

![Student Management](screenshots/students.png)

### Issue Assets

![Issue Assets](screenshots/issue-assets.png)

### Return Management

![Return Management](screenshots/returns.png)

### Overdue Management

![Overdue Management](screenshots/overdue.png)

### Transaction History

![Transaction History](screenshots/history.png)

### Student Dashboard

![Student Dashboard](screenshots/student-dashboard.png)

## Author

**Vivega Varsha L**

Electronics and Communication Engineering Graduate

Aspiring Full-Stack Developer
