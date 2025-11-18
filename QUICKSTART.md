# Quick Start Guide

Get the Approval Workflow Orchestrator up and running in minutes.

## Prerequisites

- Node.js 20+ installed
- Docker and Docker Compose installed (for PostgreSQL)

## Step-by-Step Setup

### 1. Start PostgreSQL

```bash
docker-compose up -d
```

This starts PostgreSQL on port 5432. Verify it's running:
```bash
docker-compose ps
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Database

```bash
cd backend
npm run db:generate    # Generate Prisma Client
npm run db:migrate     # Run migrations
npm run db:seed        # Seed sample workflows
cd ..
```

### 4. Start the Application

From the root directory:

```bash
npm run dev
```

This starts:
- Backend API on http://localhost:3001
- Frontend UI on http://localhost:3000

### 5. Open the Admin UI

Navigate to http://localhost:3000 in your browser.

## Try It Out

### Option 1: Using the UI

1. **View Workflows**: Click "Workflows" to see the three seeded workflows
2. **Start Instance**: Click "Start New Instance"
   - Select "Purchase Request Approval"
   - Click "Start Instance"
3. **Approve Tasks**:
   - Click "My Tasks"
   - Enter `manager@company.com`
   - Click "Approve" on the pending task
   - Enter `finance@company.com`
   - Approve the second task
4. **View Results**: Check "Instances" to see the completed workflow

### Option 2: Using the API

Start a workflow instance:
```bash
curl -X POST http://localhost:3001/instances \
  -H "Content-Type: application/json" \
  -d '{
    "workflowKey": "purchase-request",
    "externalRef": {
      "type": "purchase_request",
      "id": "PR-001",
      "amount": 5000
    }
  }'
```

Get tasks for an approver:
```bash
curl "http://localhost:3001/tasks?email=manager@company.com"
```

Approve a task (replace TASK_ID with actual ID from previous response):
```bash
curl -X POST http://localhost:3001/tasks/TASK_ID/decide \
  -H "Content-Type: application/json" \
  -d '{
    "decision": "approved",
    "comment": "Approved via API"
  }'
```

## Stopping the Application

```bash
# Stop the dev servers (Ctrl+C)

# Stop PostgreSQL
docker-compose down

# To completely remove PostgreSQL data
docker-compose down -v
```

## Troubleshooting

### Database Connection Error

Make sure PostgreSQL is running:
```bash
docker-compose ps
```

If not running, start it:
```bash
docker-compose up -d
```

### Port Already in Use

If ports 3000, 3001, or 5432 are already in use, you can:
- Stop the conflicting service
- Or modify the ports in:
  - `.env` for backend
  - `docker-compose.yml` for PostgreSQL
  - `package.json` for frontend (add `-p 3001` to next dev)

### Migration Errors

Reset the database:
```bash
cd backend
npx prisma migrate reset
npm run db:seed
```

## Next Steps

- Read the full [README.md](./README.md) for API documentation
- Create your own workflows via UI or API
- Integrate with your external systems
- Customize the email notification service

## Sample Workflow Keys

After seeding, you have these workflows available:
- `purchase-request` - Two-step serial approval
- `expense-report` - Parallel then serial approval
- `contract-approval` - Three-step mixed approval

Use these keys when starting instances via API.
