# System Architecture & Tech Choices

## Architecture
- Multi-tenant, organization-based isolation.
- Service layer for business logic.

## Tech Stack
- Backend: Spring Boot (Web, Security, Data JPA)
- Database: PostgreSQL
- Authentication: Spring Security + JWT
- ORM: Hibernate

## Integrations
- SMS Gateway (local providers)
- AI (AddisAI API)
- Workflow Automation (n8n)

## Security & Scalability
- Encryption, audit logs, scalable from monolith to microservices.
