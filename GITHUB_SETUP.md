# GitHub Setup Guide

## Step 1: Initialize Git Repository

Run these commands in PowerShell:

```powershell
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: RIFT 2026 Autonomous CI/CD Healing Agent"
```

## Step 2: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `rift-2026-cicd-healer` (or your preferred name)
3. Description: "Autonomous CI/CD Healing Agent with LLM Integration"
4. Choose Public or Private
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

## Step 3: Connect to GitHub

After creating the repository, GitHub will show you commands. Use these:

```powershell
# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/rift-2026-cicd-healer.git

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

## Step 4: Verify Upload

1. Go to your GitHub repository URL
2. Verify all files are uploaded
3. Check that README.md displays correctly

## Alternative: Using GitHub CLI

If you have GitHub CLI installed:

```powershell
# Login to GitHub
gh auth login

# Create repository and push
gh repo create rift-2026-cicd-healer --public --source=. --remote=origin --push
```

## What Gets Uploaded

The following will be uploaded to GitHub:

### Backend
- ✅ All Python agent files
- ✅ FastAPI main application
- ✅ LLM service integration
- ✅ Storage system
- ✅ Requirements.txt
- ✅ Dockerfile

### Frontend
- ✅ React application
- ✅ All pages (Dashboard, Analytics, History, Job Status)
- ✅ Components (Layout with global refresh)
- ✅ Package.json
- ✅ Dockerfile
- ✅ Nginx configuration

### Configuration
- ✅ docker-compose.yml
- ✅ .gitignore
- ✅ README.md

### Documentation
- ✅ USER_GUIDE.md
- ✅ COMPLETE_SOLUTION.md
- ✅ JSON_DOWNLOAD_VERIFICATION.md
- ✅ All other documentation files

### Scripts
- ✅ test_json_download.ps1
- ✅ test_all_features.ps1
- ✅ test_complete_workflow.ps1
- ✅ deploy.sh

### Data (Optional)
- ⚠️ Sample job data (if you want to include it)
- ⚠️ Sample error logs (if you want to include it)

Note: By default, the .gitignore excludes test output files but includes sample data.

## Troubleshooting

### Authentication Issues
If you get authentication errors:

```powershell
# Use personal access token
# Go to GitHub Settings > Developer settings > Personal access tokens
# Generate new token with 'repo' scope
# Use token as password when prompted
```

### Large Files
If you have large files:

```powershell
# Check file sizes
git ls-files | ForEach-Object { Get-Item $_ } | Sort-Object Length -Descending | Select-Object -First 10

# Remove large files if needed
git rm --cached path/to/large/file
```

### Push Rejected
If push is rejected:

```powershell
# Force push (use with caution)
git push -u origin main --force
```

## Next Steps After Upload

1. **Add Repository Description** on GitHub
2. **Add Topics**: docker, fastapi, react, llm, ci-cd, automation
3. **Enable GitHub Pages** (optional) for documentation
4. **Add Collaborators** if working in a team
5. **Set up GitHub Actions** (optional) for CI/CD
6. **Add License** if you want to specify one

## Repository Settings Recommendations

### Branch Protection
- Require pull request reviews
- Require status checks to pass
- Require branches to be up to date

### Security
- Enable Dependabot alerts
- Enable secret scanning
- Enable code scanning

### Features
- Enable Issues for bug tracking
- Enable Projects for task management
- Enable Wiki for extended documentation

## Keeping Repository Updated

After making changes:

```powershell
# Check status
git status

# Add changes
git add .

# Commit changes
git commit -m "Description of changes"

# Push to GitHub
git push
```

## Clone Repository Later

To clone your repository on another machine:

```powershell
git clone https://github.com/YOUR_USERNAME/rift-2026-cicd-healer.git
cd rift-2026-cicd-healer
docker-compose up --build
```

---

**Ready to push to GitHub!** Follow the steps above to upload your project.
