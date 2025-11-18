# Changelog

All notable changes to the Approval Workflow Orchestrator will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2024-02-05

### Added - Phase 3: Deep Expansion

#### Domain Model Expansion
- **WorkflowVersion**: Track changes to workflow definitions over time
- **WorkflowTemplate**: Reusable workflow patterns with parameters
- **ApprovalPolicy**: Business rules for conditional approval requirements
- **Delegation**: Allow approvers to delegate tasks to others
- **Comment**: Threaded comments on workflow instances
- **Attachment**: File attachments for instances (with storage adapter)
- **Deadline**: SLA tracking with escalation rules
- **AuditLog**: Comprehensive event logging for all system actions
- **WorkflowTag** and **InstanceTag**: Categorization and filtering
- **WorkflowMetrics**: Aggregated analytics per workflow definition

#### New Entity Fields
- WorkflowDefinition: `category`, `isActive`, `createdBy`
- WorkflowInstance: `priority`, `currentStepIndex`, `metadataJson`, `startedBy`
- ApprovalTask: `assigneeRole`, `metadataJson`, `dueAt`
- Added new enums: `Priority`, `DelegationStatus`, `DeadlineStatus`
- Extended enums: `WorkflowStatus` (added CANCELLED, PAUSED), `TaskStatus` (added DELEGATED, ESCALATED)

#### Extensibility & Integration
- **Adapter Interfaces**: INotificationAdapter, IStorageAdapter, IIdentityAdapter, IMetricsAdapter, IWebhookAdapter
- **Event System**: Domain events with EventBus for all state changes
- **Event Types**: 40+ defined event types for workflows, tasks, delegations, etc.
- **Stub Implementations**: In-memory adapters for all interface types
- **Plugin Architecture**: Extensible handler system for events

#### Developer Experience
- **CLI Tool**: Interactive command-line tool with 7+ commands
  - list-workflows, list-instances, list-tasks
  - start-instance, approve-task, reject-task
  - analytics for workflow metrics
- **Rich Seed Data**: 5 workflow definitions, 5 instances (various states), templates, policies, comments, tags, metrics
- **Test Infrastructure**: Vitest setup with initial test coverage
- **Comprehensive Scripts**: test, lint, format, typecheck, docker commands

#### Quality & Observability
- **Zod Validation**: Strong input validation on all API endpoints
- **Centralized Error Handling**: Consistent error responses with proper HTTP codes
- **Structured Logging**: Pino logger with contextual logging
- **Metrics Abstraction**: Pluggable metrics system
- **Error Types**: AppError, ValidationError, NotFoundError, ConflictError, etc.

#### Documentation
- **PHASE3_OVERVIEW.md**: Comprehensive Phase 3 plan and implementation guide
- **Enhanced README**: Updated with architecture, domain model, integration guides
- **CHANGELOG.md**: This file
- **Code Comments**: Extensive inline documentation

#### DevOps & Infrastructure
- **Dockerfiles**: Production-ready Dockerfiles for backend and frontend
- **Docker Compose**: Complete stack with backend, frontend, and PostgreSQL
- **Health Checks**: Container health checks for all services
- **Environment Examples**: .env.example with all configuration options

### Changed - Phase 2: Foundation & Consistency

#### API Improvements
- All routes now use Zod validation
- Consistent error handling across all endpoints
- Enhanced logging for all operations
- Metrics recording for key events
- Improved type safety end-to-end

#### Database Schema
- Added indexes for better query performance
- Added cascade deletes for data consistency
- Enhanced relationships between entities
- Migration-ready schema changes

#### Scripts & Tooling
- Standardized package.json scripts across monorepo
- Added lint, format, typecheck to all packages
- Docker commands in root package.json
- Enhanced database scripts (reset, push, studio)

### Fixed
- Type safety issues in API routes
- Missing error handling in workflow engine
- Inconsistent response formats

### Breaking Changes
- **Database Schema**: Significant changes require migration
  - Run `npm run db:generate && npm run db:migrate` to update
- **Prisma Client**: Must regenerate after schema changes
- **Environment Variables**: New variables added to .env.example

### Migration Guide

#### From v1.0.0 to v2.0.0

1. **Update Dependencies**:
   ```bash
   npm install
   ```

2. **Generate Prisma Client**:
   ```bash
   cd backend
   npm run db:generate
   ```

3. **Run Migrations**:
   ```bash
   npm run db:migrate
   ```

4. **Seed New Data** (optional):
   ```bash
   npm run db:seed
   ```

5. **Update Environment Variables**:
   - Review `backend/.env.example` for new variables
   - Add `LOG_LEVEL` if desired (defaults to 'info')

### Notes
- All existing API endpoints remain backward compatible
- New fields are optional or have defaults
- Existing workflow instances will continue to work
- Consider running `npm run db:reset` for a fresh start with rich seed data

## [1.0.0] - 2024-01-01

### Added
- Initial release
- Basic workflow definitions with serial/parallel steps
- Workflow instances and approval tasks
- REST API with Fastify
- Prisma + PostgreSQL database
- Next.js admin UI
- Basic seed data
- Docker Compose for PostgreSQL
- Email notification stubs

[2.0.0]: https://github.com/yourorg/approval-workflow-orchestrator/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/yourorg/approval-workflow-orchestrator/releases/tag/v1.0.0
