# RIFT 2026 - Autonomous CI/CD Healing Agent

## 🤖 Multi-Agent AI Architecture

> This prototype architecture was generated using a **Multi-Agent AI planning system**, where specialized AI agents collaboratively transformed the promotional concept into a production-ready DevOps architecture blueprint.

## 🎯 Project Overview

An autonomous self-healing DevOps pipeline that detects, fixes, commits, and verifies code failures automatically using a multi-agent AI system.

**Hackathon**: RIFT 2026  
**Track**: AI/ML • DevOps Automation • Agentic Systems  
**Tech Stack**: Python (FastAPI) + React + Docker + LLM Integration

---

## 🏗️ Multi-Agent System Architecture

### Agent Collaboration Flow

```
Promotion Idea
      ↓
Architect Agent → Extracts core requirements & designs system
      ↓
DevOps Agent → Defines CI/CD healing loop & workflow
      ↓
Executor Agent → Defines sandbox & testing execution
      ↓
Security Agent → Validates constraints & safety measures
      ↓
Evaluator Agent → Defines scoring logic & metrics
      ↓
Final Output → Complete Technical Blueprint
```

### 🤖 Agent Breakdown

#### 1. **Architect Agent**
- **Role**: System Design & Architecture
- **Responsibilities**:
  - Analyzes repository structure
  - Designs component architecture
  - Defines data flow
  - Creates technical specifications

#### 2. **DevOps Agent**
- **Role**: CI/CD Pipeline Management
- **Responsibilities**:
  - Designs healing loop workflow
  - Manages Git operations
  - Orchestrates test execution
  - Handles branch creation and commits

#### 3. **Executor Agent**
- **Role**: Code Execution & Testing
- **Responsibilities**:
  - Runs tests in Docker sandbox
  - Captures execution logs
  - Detects failures
  - Applies code patches

#### 4. **Security Agent**
- **Role**: Security & Validation
- **Responsibilities**:
  - Validates GitHub URLs
  - Sanitizes inputs
  - Enforces rate limits
  - Ensures sandbox isolation
  - Prevents unauthorized operations

#### 5. **Evaluator Agent**
- **Role**: Performance Evaluation & Scoring
- **Responsibilities**:
  - Calculates RIFT 2026 scores
  - Generates recommendations
  - Evaluates code quality
  - Produces final reports

---

## 📊 System Input/Output

### System Inputs

**User Inputs (Frontend)**:
- GitHub Repository URL
- Team Name
- Team Leader Name
- Retry Limit (default: 5)

**System Inputs (Automated)**:
- Repository files
- Test files
- CI configuration
- Lint reports
- Stack traces
- Execution logs

### System Outputs

**Frontend Outputs**:
- Repository analyzed ✓
- Branch created: `TEAM_NAME_LEADER_NAME_AI_Fix`
- Total failures detected
- Fixes applied
- Final CI/CD status (PASSED / FAILED)
- Score breakdown
- Timeline visualization

**Backend Outputs**:
- `results.json` - Complete healing report
- Git branch with commits
- Commit messages prefixed with `[AI-AGENT]`
- Iteration logs
- Error classifications
- LLM analysis for each error

---

## 🔄 Execution Workflow

### Complete Healing Process (10 Steps)

1. **Clone Repository** - Fetch code from GitHub
2. **Analyze Structure** - Discover files, tests, dependencies
3. **Discover Tests** - Identify test files and framework
4. **Run Tests in Docker** - Execute in isolated sandbox
5. **Capture Failures** - Collect errors and stack traces
6. **Classify Bug Type** - Categorize as:
   - `LINTING` - Code style violations
   - `SYNTAX` - Python syntax errors
   - `LOGIC` - Logical errors in code
   - `TYPE_ERROR` - Type checking failures
   - `IMPORT` - Missing imports/modules
   - `INDENTATION` - Indentation errors
7. **Generate Targeted Fix** - Use LLM to create solution
8. **Apply Patch** - Modify code automatically
9. **Commit with [AI-AGENT]** - Create Git commit
10. **Push New Branch** - Push to `TEAM_NAME_LEADER_NAME_AI_Fix`
11. **Trigger CI/CD** - Verify fixes work
12. **Repeat** - Continue until tests pass or retry limit reached

---

## 🎯 Branch Naming Logic

**Algorithm**:
```python
team_name = "RIFT ORGANISERS"
leader_name = "JOHN DOE"

# Transform
team_upper = team_name.upper()  # "RIFT ORGANISERS"
team_clean = team_upper.replace(" ", "_")  # "RIFT_ORGANISERS"

leader_upper = leader_name.upper()  # "JOHN DOE"
leader_clean = leader_upper.replace(" ", "_")  # "JOHN_DOE"

# Final branch name
branch = f"{team_clean}_{leader_clean}_AI_Fix"
# Result: "RIFT_ORGANISERS_JOHN_DOE_AI_Fix"
```

**Validation**: Strictly enforced format

---

## 🔒 Security Safeguards

- ✅ **No push to main branch** - Only creates new branches
- ✅ **Resource-limited Docker execution** - Memory: 512MB, CPU: 1.0
- ✅ **Timeout protection** - 5 minutes per iteration
- ✅ **Configurable retry limit** - Default: 5 iterations
- ✅ **No hardcoded paths** - Dynamic path resolution
- ✅ **Input sanitization** - All user inputs validated
- ✅ **Rate limiting** - Prevents abuse
- ✅ **Sandbox isolation** - Tests run in isolated containers

---

## 📈 Scoring Logic (RIFT 2026 Specification)

```python
Base Score = 100
Speed Bonus = +10 if runtime < 5 minutes
Efficiency Penalty = −2 per commit over 20
Final Score = Base + Bonus − Penalty
```

### Example Calculations

**Scenario 1**: Fast completion, few commits
- Base: 100
- Runtime: 3 minutes → Bonus: +10
- Commits: 15 → Penalty: 0
- **Final Score: 110**

**Scenario 2**: Slow completion, many commits
- Base: 100
- Runtime: 8 minutes → Bonus: 0
- Commits: 25 → Penalty: −10 (5 excess × 2)
- **Final Score: 90**

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+
- Python 3.11+

### Installation

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/rift-2026-cicd-healer.git
cd rift-2026-cicd-healer

# Start application
docker-compose up --build
```

### Access Points
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

---

## 📦 Tech Stack

### Frontend
- **Framework**: React 18 (Functional Components + Hooks)
- **UI Library**: Material-UI (MUI)
- **State Management**: Context API
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Deployment**: Vercel / Netlify

### Backend
- **Framework**: FastAPI (Python 3.11)
- **Multi-Agent**: Custom implementation
- **LLM Integration**: OpenAI GPT-4 / Anthropic Claude
- **Storage**: File-based JSON storage
- **Containerization**: Docker
- **Git Automation**: GitPython
- **Testing**: Pytest

### DevOps
- **Containerization**: Docker + Docker Compose
- **Sandbox**: Isolated Docker containers
- **CI/CD**: GitHub Actions (optional)
- **Deployment**: Railway / AWS / Render

---

## 🎨 Features

### ✅ Implemented Features

- [x] Multi-Agent AI Architecture
- [x] Autonomous code healing
- [x] LLM-powered error analysis
- [x] Docker sandbox execution
- [x] Git automation (branch, commit, push)
- [x] Real-time progress tracking
- [x] Error classification (6 types)
- [x] RIFT 2026 scoring system
- [x] JSON result download
- [x] React dashboard with analytics
- [x] Persistent storage
- [x] Security validation
- [x] Rate limiting
- [x] API documentation

---

## 📊 API Endpoints

### Job Management
- `POST /api/heal` - Submit healing job
- `GET /api/status/{job_id}` - Get job status
- `GET /api/jobs` - List all jobs

### Error Tracking
- `GET /api/errors/{job_id}` - Get job errors
- `GET /api/url-errors?url={url}` - Get errors by URL

### System Info
- `GET /api/metrics` - System metrics
- `GET /api/storage-stats` - Storage statistics
- `GET /api/architecture` - System architecture
- `GET /api/healing-pipeline` - Pipeline design
- `GET /api/security-policy` - Security policy

---

## 🎯 RIFT 2026 Compliance

This project fully implements the RIFT 2026 requirements:

✅ **Multi-Agent AI System** - 5 specialized agents  
✅ **Autonomous Healing** - No human intervention  
✅ **LLM Integration** - GPT-4 / Claude for analysis  
✅ **Docker Sandbox** - Isolated execution  
✅ **Git Automation** - Branch creation & commits  
✅ **Error Classification** - 6 bug types  
✅ **Scoring System** - Exact RIFT 2026 formula  
✅ **React Dashboard** - Real-time visualization  
✅ **Security** - Multiple safeguards  
✅ **Deployment Ready** - Fully containerized  

---

## 📝 License

MIT License - See LICENSE file for details

---

## 👥 Team

**Team Name**: RIFT ORGANISERS  
**Track**: AI/ML • DevOps Automation • Agentic Systems  
**Hackathon**: RIFT 2026

---

## 🙏 Acknowledgments

This project demonstrates the power of multi-agent AI systems in automating complex DevOps workflows. The architecture was designed to showcase how specialized AI agents can collaborate to solve real-world problems in software development and deployment.

---

**Built with ❤️ for RIFT 2026**
