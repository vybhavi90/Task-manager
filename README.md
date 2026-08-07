# Task Manager

## API Documentation (Swagger UI)

Interactive API docs are available while the backend is running:

**URL:** `http://localhost:8080/swagger-ui/index.html`

The Swagger UI lets you explore all endpoints, view request/response schemas, and execute requests directly from the browser. The raw OpenAPI spec is also available at `http://localhost:8080/v3/api-docs`.

---

## Backend

The backend is a Spring Boot application running on port **8080**.

### H2 Database Console

The backend uses an in-memory H2 database. A web-based console is available while the backend is running.

**URL:** `http://localhost:8080/h2-console`

| Field    | Value                |
|----------|----------------------|
| JDBC URL | `jdbc:h2:mem:taskdb` |
| Username | `sa`                 |
| Password | *(leave blank)*      |

> Note: The database is in-memory and resets on every backend restart.

## Frontend

The frontend is a React application. Install dependencies and start the dev server:

```bash
cd task-manager-frontend
npm install
npm run dev
```
