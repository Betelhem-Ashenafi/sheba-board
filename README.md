# ShebaBoard Backend

This is the backend for the ShebaBoard project management platform.

## Tech Stack
- **Java**: Spring Boot
- **Database**: PostgreSQL / MySQL (Configured via `application.properties`)
- **Security**: Spring Security + JWT
- **Build Tool**: Maven / Gradle (Assumed)

## Setup

1.  **Database**:
    *   Install **PostgreSQL**.
    *   Create a database named `shebaboard`.
    *   Update `src/main/resources/application.properties` with your PostgreSQL username and password.
2.  **Build**: Run `mvn clean install` or use VS Code "Java Projects" view.
3.  **Run**: Run the application using `mvn spring-boot:run` or via VS Code.

## API Endpoints

### Authentication
- `POST /auth/register`: Register a new user.
- `POST /auth/login`: Login and get a JWT token.

### Projects
- `GET /projects`: List all projects.
- `POST /projects`: Create a new project.

### Tasks
- `GET /tasks`: List all tasks.
- `POST /tasks`: Create a new task.

### Organizations
- `GET /organizations`: List all organizations.
- `POST /organizations`: Create a new organization.

## Security
The API is secured using JWT. Include the token in the `Authorization` header as `Bearer <token>` for protected endpoints.
