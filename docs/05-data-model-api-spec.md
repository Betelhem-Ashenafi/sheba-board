# Data Model & API Specification

## ER Diagram
- Users, Organizations, Projects, Tasks, Comments, Payments, Notifications, AuditLogs

## PostgreSQL Schema
- 11 tables (see ERD)

## OpenAPI Endpoints
- /auth/register, /auth/login
- /projects, /tasks, /tasks/{id}/comment
- /notifications/sms, /ai/summarize, /ai/analyze
- /dashboard, /payment/checkout, /admin/logs

## Request/Response Schemas
- Defined in OpenAPI spec
