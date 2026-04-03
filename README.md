# 📋 Production-Ready Task Management System

A full-stack task management application built with **FastAPI** (backend) and **React + TypeScript** (frontend) featuring authentication, real-time UI updates, analytics, and comprehensive task management capabilities.

## ✨ Features

### 🔐 Authentication & Security
- ✅ User registration and login with JWT tokens
- ✅ Password hashing with bcrypt
- ✅ Rate limiting on auth endpoints (5/min register, 10/min login)
- ✅ Protected routes with OAuth2 dependency injection
- ✅ Email validation

### 📋 Task Management
- ✅ Full CRUD operations (Create, Read, Update, Delete)
- ✅ Soft delete implementation (non-destructive)
- ✅ Bulk task creation (create multiple tasks at once)
- ✅ Task filtering by status and priority
- ✅ Full-text search on title and description
- ✅ Sorting by title, due date, creation date
- ✅ Pagination with configurable limits
- ✅ Status tracking (todo, in_progress, done)
- ✅ Priority levels (low, medium, high)
- ✅ Due dates and tags

### 💬 Comments & Collaboration
- ✅ Add comments to tasks
- ✅ Edit/delete comments (owner only)
- ✅ Comment threading per task
- ✅ Timestamp tracking

### 📎 File Management
- ✅ Multiple file uploads per task
- ✅ File type validation (pdf, doc, docx, xlsx, images, etc.)
- ✅ File size validation (10MB max per file, 5 files max per upload)
- ✅ File download with correct MIME types
- ✅ Secure file deletion

### 📊 Analytics & Reporting
- ✅ Task statistics dashboard with visual charts
- ✅ Tasks grouped by status and priority
- ✅ User performance metrics
- ✅ 7-day task creation trends
- ✅ CSV export functionality

## 🛠️ Tech Stack

### Backend
- FastAPI 0.124.4
- SQLAlchemy 2.0.48
- Pydantic 2.10.6
- JWT with python-jose
- bcrypt 3.2.2 + passlib 1.7.4
- slowapi (Rate Limiting)

### Frontend
- React 18
- TypeScript
- Vite 5.4.21
- Axios
- React Router

## 🚀 Quick Start

### Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run development server
uvicorn src.main:app --reload
```

Backend: **http://localhost:8000**
API Docs: **http://localhost:8000/docs**

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend: **http://localhost:5173**

## 🧪 Test Credentials

### Quick Login
```
Email:    testuser@example.com
Password: testpass123
```

### Create New Account
```
Email:    demo@taskmanager.com
Password: DemoPassword123
```

## 📝 API Endpoints

### Authentication
```
POST   /api/auth/register       - Register new user
POST   /api/auth/login          - Login and get JWT token
GET    /api/auth/me             - Get current user
```

### Tasks
```
GET    /api/tasks               - List tasks (filters, search, sort)
POST   /api/tasks               - Create task
GET    /api/tasks/{id}          - Get single task
PUT    /api/tasks/{id}          - Update task
DELETE /api/tasks/{id}          - Delete task (soft)
POST   /api/tasks/bulk          - Create multiple tasks
```

### Comments
```
GET    /api/comments/tasks/{id} - List comments
POST   /api/comments/tasks/{id} - Add comment
PUT    /api/comments/{id}       - Update comment
DELETE /api/comments/{id}       - Delete comment
```

### Files
```
POST   /api/files/tasks/{id}/upload   - Upload files
GET    /api/files/tasks/{id}          - List files
GET    /api/files/{id}/download       - Download file
DELETE /api/files/{id}                - Delete file
```

### Analytics
```
GET    /api/analytics/overview        - Task summary
GET    /api/analytics/user-performance - User metrics
GET    /api/analytics/trends           - 7-day trends
GET    /api/analytics/export-csv       - Export as CSV
```

## 🏗️ Project Structure

```
├── backend/
│   ├── src/
│   │   ├── main.py              # FastAPI app
│   │   ├── models.py            # Database models
│   │   ├── schemas.py           # Pydantic schemas
│   │   ├── utils.py             # JWT, hashing
│   │   ├── database.py          # DB config
│   │   └── routes/              # API endpoints
│   ├── requirements.txt
│   └── task_manager.db
│
├── frontend/
│   ├── src/
│   │   ├── pages/               # Page components
│   │   ├── contexts/            # Auth context
│   │   ├── services/            # API client
│   │   └── index.css            # Global styles
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## 🔒 Security Features

- ✅ JWT Authentication
- ✅ Password Hashing (bcrypt)
- ✅ Rate Limiting
- ✅ CORS Protection
- ✅ Input Validation
- ✅ Authorization Checks
- ✅ File Type Validation
- ✅ File Size Limits (10MB)
- ✅ Soft Deletes (no data loss)
- ✅ SQL Injection Prevention

## 📊 Database Indexes

Optimized with:
- Single column indexes: email, title, status, priority, owner_id, created_at, is_deleted
- Composite indexes: (owner_id, status), (owner_id, priority)
- Foreign key indexes for efficient joins

## 🛣️ Query Examples

### Filter tasks
```bash
GET /api/tasks?status=in_progress&priority=high&search=urgent&sort_by=due_date&limit=10
```

### Create task
```bash
POST /api/tasks
{
  "title": "Design homepage",
  "status": "todo",
  "priority": "high",
  "description": "Create responsive design"
}
```

### Export CSV
```bash
GET /api/analytics/export-csv
# Returns CSV file
```

## 📈 Features Checklist

✅ **Backend**
- Authentication (Register, Login, Me)
- Tasks (CRUD, Bulk, Search, Filter, Sort, Pagination)
- Comments (CRUD with auth)
- Files (Upload, Download, Delete, Validation)
- Analytics (Overview, Trends, Performance, CSV Export)
- Input Validation & Error Handling
- Global Error Middleware
- CORS Configuration
- Rate Limiting
- SQL Indexes
- Swagger Docs

✅ **Frontend**
- Auth Pages (Login, Register)
- Dashboard with Charts
- Task List with Filters & Sorting & Pagination
- Task Detail with Edit, Comments, Files
- Bulk Create
- Analytics Dashboard
- User Profile
- Responsive Design
- Form Validation
- Loading States
- Error Handling
- Confirmation Dialogs

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Backend (change port)
uvicorn src.main:app --reload --port 8001

# Frontend (already configurable)
npm run dev -- --port 3000
```

### Database Issues
```bash
# Reset database
rm backend/task_manager.db
# Will recreate on startup
```

### Backend Connection Error
```bash
# Ensure backend is running
# Check CORS origins in src/main.py
# Clear browser cache
```

## 📚 Documentation

- **FastAPI Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Code Comments**: Throughout codebase

## 🚀 Production Deployment

### Backend
```bash
# Install gunicorn
pip install gunicorn

# Run with gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 src.main:app
```

### Frontend
```bash
# Build for production
npm run build

# Deploy dist/ folder to static hosting
```

## 📄 License

MIT License - feel free to use in your projects

## 👨‍💻 Status

✅ **Production Ready** | **v1.0.0** | **All Features Complete**

---

**Latest Updated**: April 2026
