# Approval Workflow Orchestrator

A flexible approval workflow system that supports serial and parallel approval steps, enabling external systems to start workflow instances and track approvals through completion.

## Features

- **Flexible Workflow Definitions**: Define multi-step approval workflows with serial or parallel steps
- **Serial Steps**: Approvals required sequentially, one after another
- **Parallel Steps**: Multiple approvers must approve simultaneously
- **External System Integration**: REST API for starting and tracking workflow instances
- **Full Audit Trail**: Complete history of all approvals, rejections, and comments
- **Admin UI**: Next.js-based interface for managing workflows and reviewing instances
- **Email Notifications**: Stub implementation for notifying approvers (ready for integration)

## Tech Stack

- **Backend**: Node.js, Fastify, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Monorepo**: npm workspaces

## Architecture

### Domain Model

#### WorkflowDefinition
Defines the template for an approval workflow:
- `id`: Unique identifier
- `key`: Human-readable unique key (e.g., "purchase-request")
- `name`: Display name
- `description`: Optional description
- `stepsJson`: JSON defining the approval steps (see format below)
- `createdAt`, `updatedAt`: Timestamps

#### WorkflowInstance
A running instance of a workflow:
- `id`: Unique identifier
- `definitionId`: Reference to WorkflowDefinition
- `externalRefJson`: External context data (e.g., purchase request details)
- `status`: `RUNNING`, `COMPLETED`, or `REJECTED`
- `createdAt`, `completedAt`: Timestamps

#### ApprovalTask
An individual approval task:
- `id`: Unique identifier
- `instanceId`: Reference to WorkflowInstance
- `stepIndex`: Which step this task belongs to (0-indexed)
- `assigneeEmail`: Email of the approver
- `status`: `PENDING`, `APPROVED`, or `REJECTED`
- `decidedAt`: When the decision was made
- `comment`: Optional comment from approver
- `createdAt`: Timestamp

## Workflow Steps JSON Format

The `stepsJson` field in WorkflowDefinition uses the following format:

```json
{
  "steps": [
    {
      "type": "serial",
      "approvers": [
        {
          "email": "manager@company.com",
          "role": "Manager"
        }
      ]
    },
    {
      "type": "parallel",
      "approvers": [
        {
          "email": "legal@company.com",
          "role": "Legal Counsel"
        },
        {
          "email": "finance@company.com",
          "role": "Finance Director"
        }
      ]
    },
    {
      "type": "serial",
      "approvers": [
        {
          "email": "ceo@company.com",
          "role": "CEO"
        }
      ]
    }
  ]
}
```

### Step Types

- **`serial`**: Approvers in this step must approve sequentially. All approvers in the step must approve before moving to the next step.
- **`parallel`**: All approvers in this step receive tasks simultaneously and all must approve before moving to the next step.

### Approver Object

- `email` (required): Email address of the approver
- `role` (optional): Display name for the approver's role

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- npm or pnpm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd approval-workflow-orchestrator
```

2. Install dependencies:
```bash
npm install
```

3. Set up the backend environment:
```bash
cd backend
cp .env.example .env
# Edit .env and configure your PostgreSQL connection
```

Example `.env`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/approval_workflow?schema=public"
PORT=3001
HOST=0.0.0.0
```

4. Run database migrations:
```bash
cd backend
npm run db:generate
npm run db:migrate
```

5. Seed the database with sample workflows:
```bash
npm run db:seed
```

### Running the Application

#### Development Mode

Run both backend and frontend in development mode:

```bash
# From root directory
npm run dev
```

Or run them separately:

```bash
# Backend (runs on port 3001)
npm run dev:backend

# Frontend (runs on port 3000)
npm run dev:frontend
```

#### Production Mode

```bash
# Build everything
npm run build

# Start backend
cd backend && npm start

# Start frontend
cd frontend && npm start
```

### Access the Application

- **Admin UI**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/health

## API Documentation

### Base URL
```
http://localhost:3001
```

### Workflow Definitions

#### List Workflow Definitions
```http
GET /definitions
```

Response:
```json
{
  "definitions": [
    {
      "id": "clx...",
      "key": "purchase-request",
      "name": "Purchase Request Approval",
      "description": "Two-step approval workflow",
      "stepsJson": { ... },
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### Get Workflow Definition
```http
GET /definitions/:id
```

#### Create Workflow Definition
```http
POST /definitions
Content-Type: application/json

{
  "key": "expense-report",
  "name": "Expense Report Approval",
  "description": "Approve employee expense reports",
  "stepsJson": {
    "steps": [
      {
        "type": "serial",
        "approvers": [
          { "email": "manager@company.com", "role": "Manager" }
        ]
      }
    ]
  }
}
```

#### Update Workflow Definition
```http
PUT /definitions/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "description": "Updated description",
  "stepsJson": { ... }
}
```

#### Delete Workflow Definition
```http
DELETE /definitions/:id
```

### Workflow Instances

#### Start Workflow Instance
```http
POST /instances
Content-Type: application/json

{
  "workflowKey": "purchase-request",
  "externalRef": {
    "type": "purchase_request",
    "id": "PR-001",
    "amount": 5000,
    "requestedBy": "john.doe@company.com",
    "description": "New office chairs"
  }
}
```

Response:
```json
{
  "instance": {
    "id": "clx...",
    "definitionId": "clx...",
    "externalRefJson": { ... },
    "status": "RUNNING",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "completedAt": null,
    "definition": { ... },
    "tasks": [ ... ]
  }
}
```

#### List Workflow Instances
```http
GET /instances?status=RUNNING&limit=50&offset=0
```

Query parameters:
- `status` (optional): Filter by status (`RUNNING`, `COMPLETED`, `REJECTED`)
- `limit` (optional): Number of results (default: 50)
- `offset` (optional): Pagination offset (default: 0)

#### Get Workflow Instance
```http
GET /instances/:id
```

Returns full instance details including all tasks and their history.

### Approval Tasks

#### Get Tasks for User
```http
GET /tasks?email=manager@company.com&status=PENDING
```

Query parameters:
- `email` (required): Email address of the user
- `status` (optional): Filter by status (`PENDING`, `APPROVED`, `REJECTED`)

#### Get Task Details
```http
GET /tasks/:id
```

#### Approve or Reject Task
```http
POST /tasks/:id/decide
Content-Type: application/json

{
  "decision": "approved",
  "comment": "Looks good, approved!"
}
```

Request body:
- `decision` (required): Either `"approved"` or `"rejected"`
- `comment` (optional): Approver's comment

## Integration Guide for External Systems

### Typical Integration Flow

1. **Define Workflow** (one-time setup)
   - Use API or Admin UI to create workflow definition
   - Note the `key` for the workflow

2. **Start Instance** (when approval is needed)
   - Call `POST /instances` with workflow key and context data
   - Store the returned instance ID for tracking

3. **Monitor Progress** (optional)
   - Poll `GET /instances/:id` to check status
   - Or implement webhooks (future enhancement)

4. **Handle Completion**
   - When instance status becomes `COMPLETED` or `REJECTED`
   - Retrieve final state and proceed accordingly

### Example: Purchase Request System

```javascript
// 1. When user submits purchase request
const response = await fetch('http://localhost:3001/instances', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    workflowKey: 'purchase-request',
    externalRef: {
      type: 'purchase_request',
      id: purchaseRequest.id,
      amount: purchaseRequest.amount,
      requestedBy: purchaseRequest.userId,
      description: purchaseRequest.description
    }
  })
})

const { instance } = await response.json()

// 2. Store instance ID with your purchase request
await db.purchaseRequests.update({
  where: { id: purchaseRequest.id },
  data: { workflowInstanceId: instance.id }
})

// 3. Later, check status
const statusResponse = await fetch(`http://localhost:3001/instances/${instance.id}`)
const { instance: currentInstance } = await statusResponse.json()

if (currentInstance.status === 'COMPLETED') {
  // Approval complete - proceed with purchase
  await processPurchase(purchaseRequest.id)
} else if (currentInstance.status === 'REJECTED') {
  // Approval rejected - notify user
  await notifyRejection(purchaseRequest.id)
}
```

### Email Notification Integration

The system includes email notification stubs in `backend/src/services/email-notifier.ts`. To integrate with an actual email service:

1. Install your email service SDK (e.g., SendGrid, AWS SES, Mailgun)
2. Update `EmailNotifier` class methods to call your email service
3. Configure API keys and credentials via environment variables

Example integration with SendGrid:

```typescript
import sgMail from '@sendgrid/mail'

export class EmailNotifier {
  constructor() {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY!)
  }

  async notifyNewTask(
    approverEmail: string,
    workflowName: string,
    instanceId: string,
    taskId: string
  ): Promise<void> {
    await sgMail.send({
      to: approverEmail,
      from: 'noreply@company.com',
      subject: `New Approval Request: ${workflowName}`,
      text: `You have a new approval request...`,
      html: `<p>You have a new approval request for: <strong>${workflowName}</strong></p>`
    })
  }
}
```

## Seeded Sample Data

The seed script creates three workflow definitions:

### 1. Purchase Request Approval
- **Key**: `purchase-request`
- **Steps**:
  1. Manager approval (serial)
  2. Finance Director approval (serial)

### 2. Expense Report Approval
- **Key**: `expense-report`
- **Steps**:
  1. Manager + HR approval (parallel)
  2. CFO approval (serial)

### 3. Contract Approval
- **Key**: `contract-approval`
- **Steps**:
  1. Department Head approval (serial)
  2. Legal + Finance approval (parallel)
  3. CEO approval (serial)

## Vertical Slice Demo

To test the complete workflow:

1. **Start the application**:
   ```bash
   npm run dev
   ```

2. **Open Admin UI**: http://localhost:3000

3. **View Workflows**:
   - Navigate to "Workflows"
   - See the three seeded workflows

4. **Start Instance**:
   - Click "Start New Instance"
   - Select "Purchase Request Approval"
   - Use default JSON or customize
   - Click "Start Instance"

5. **Approve Tasks**:
   - Navigate to "My Tasks"
   - Enter `manager@company.com` as your email
   - See pending approval task
   - Click "Approve" and add a comment
   - Instance progresses to next step

6. **Continue Approvals**:
   - Change email to `finance@company.com`
   - Approve the second task
   - Instance status changes to "COMPLETED"

7. **View Instance History**:
   - Navigate to "Instances"
   - Click on the completed instance
   - See full approval timeline with all decisions and comments

## Project Structure

```
approval-workflow-orchestrator/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Database schema
│   │   └── seed.ts                # Seed data script
│   ├── src/
│   │   ├── routes/
│   │   │   ├── definitions.ts     # Workflow definition routes
│   │   │   ├── instances.ts       # Instance routes
│   │   │   └── tasks.ts           # Task routes
│   │   ├── services/
│   │   │   ├── workflow-engine.ts # Core workflow logic
│   │   │   └── email-notifier.ts  # Email notification stub
│   │   ├── types/
│   │   │   └── workflow.ts        # TypeScript types
│   │   └── index.ts               # Fastify server
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── workflows/         # Workflow management pages
│   │   │   ├── instances/         # Instance pages
│   │   │   ├── tasks/             # Task management page
│   │   │   ├── layout.tsx         # Root layout
│   │   │   ├── page.tsx           # Home page
│   │   │   └── globals.css        # Global styles
│   │   └── lib/
│   │       └── api.ts             # API client
│   ├── package.json
│   ├── tsconfig.json
│   └── next.config.js
├── package.json                   # Root package.json (workspaces)
└── README.md
```

## Workflow Engine Logic

### Step Progression Rules

1. **Workflow Start**:
   - Creates workflow instance with `RUNNING` status
   - Creates all tasks for step 0 (first step)
   - Sends email notifications to approvers

2. **Task Decision**:
   - When task is approved/rejected, check if step is complete
   - For serial steps: All tasks must be approved
   - For parallel steps: All tasks must be approved
   - Any rejection stops the workflow

3. **Step Complete**:
   - If rejection exists: Mark instance as `REJECTED`
   - If all tasks approved and more steps exist: Create tasks for next step
   - If all tasks approved and no more steps: Mark instance as `COMPLETED`

### Serial vs Parallel Steps

**Serial Steps**:
- Currently implemented with one approver per step
- All approvers must approve in sequence
- Useful for hierarchical approvals (Manager → Director → VP)

**Parallel Steps**:
- Multiple approvers receive tasks simultaneously
- ALL must approve before proceeding
- Useful for cross-functional reviews (Legal + Finance + Security)

## Future Enhancements

- **Webhooks**: Notify external systems of status changes
- **Conditional Routing**: Branch based on data (e.g., amount thresholds)
- **Delegations**: Allow approvers to delegate tasks
- **Escalations**: Auto-escalate overdue tasks
- **SLA Tracking**: Monitor and alert on approval times
- **Advanced Parallel Logic**: Support "any N of M" approvals
- **Workflow Versioning**: Track and manage workflow definition versions
- **Audit Exports**: Export approval history to PDF/CSV

## Development

### Database Migrations

Create a new migration:
```bash
cd backend
npm run db:migrate
```

Reset database:
```bash
cd backend
npx prisma migrate reset
```

### Prisma Studio

Browse database with Prisma Studio:
```bash
cd backend
npm run db:studio
```

### Type Generation

Regenerate Prisma Client after schema changes:
```bash
cd backend
npm run db:generate
```

## License

MIT

## Support

For issues and questions, please open an issue in the repository.
