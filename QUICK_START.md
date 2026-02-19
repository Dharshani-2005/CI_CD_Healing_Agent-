# 🚀 RIFT 2026 - Quick Start Guide

## ✅ All Code Issues Fixed!

The codebase has been corrected and is ready to run.

---

## 🎯 What Was Fixed

1. ✅ Removed duplicate file: `frontend/src/App.ja`
2. ✅ Fixed incomplete regex patterns in `backend/agents/security_agent.py`
3. ✅ Enhanced `backend/agents/evaluator_agent.py` with additional methods
4. ✅ All Python files compile successfully
5. ✅ All React components are properly structured

---

## 🏃 Run in 3 Steps

### Step 1: Start Services
```bash
docker-compose up -d
```

### Step 2: Wait for Services (10 seconds)
```bash
# Check if services are running
docker-compose ps
```

### Step 3: Access Application
- **Dashboard**: http://localhost:3000
- **API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

---

## 🧪 Test the API

```bash
# Health check
curl http://localhost:8000

# Start a healing job
curl -X POST http://localhost:8000/api/heal \
  -H "Content-Type: application/json" \
  -d '{
    "github_url": "https://github.com/username/repo",
    "team_name": "Team Alpha",
    "team_leader": "John Doe",
    "retry_limit": 5
  }'
```

---

## 📊 System Overview

### Backend (Port 8000)
- FastAPI application
- 5 specialized AI agents
- Docker sandbox for safe execution
- Redis for job queue

### Frontend (Port 3000)
- React dashboard
- Material-UI components
- Real-time job tracking
- Analytics and history

### Services
- **backend**: FastAPI + Multi-Agent System
- **frontend**: React + Nginx
- **redis**: Job queue and caching
- **sandbox**: Isolated execution environment

---

## 🔧 Development Mode

### Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend
```bash
cd frontend
npm install
npm start
```

---

## 📝 View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

---

## 🛑 Stop Services

```bash
docker-compose down
```

---

## 🎉 You're Ready!

The application is fully functional and ready for:
- ✅ Local testing
- ✅ Development
- ✅ Production deployment
- ✅ RIFT 2026 submission

For detailed information, see `FIXES_APPLIED.md`
