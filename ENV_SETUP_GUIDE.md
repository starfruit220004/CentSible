# CentSible - Environment Setup & Security Fixes

## Overview
This document outlines the environment configuration setup for CentSible (Frontend & Backend), security improvements, and potential issues found and fixed.

---

## 🔒 Security Improvements Made

### Backend Issues Fixed:
1. **Hardcoded Secret Key** ❌ → Moved to `.env` ✅
   - Old: `SECRET_KEY = 'django-insecure-...'` (exposed in code)
   - New: `SECRET_KEY = os.getenv('SECRET_KEY')`

2. **Hardcoded Email Credentials** ❌ → Moved to `.env` ✅
   - Old: `EMAIL_HOST_USER = 'hannahjeanbalimbingan@gmail.com'` (exposed)
   - Old: `EMAIL_HOST_PASSWORD = 'zgopxtgyjjgejwyn'` (exposed)
   - New: Loaded from environment variables

3. **DEBUG Mode Always True** ❌ → Configurable ✅
   - Old: `DEBUG = True`
   - New: `DEBUG = os.getenv('DEBUG', 'True') == 'True'`

4. **CORS Too Permissive** ❌ → Restricted ✅
   - Old: `CORS_ALLOW_ALL_ORIGINS = True` (allows all)
   - New: `CORS_ALLOWED_ORIGINS` from `.env` (specific hosts only)

5. **ALLOWED_HOSTS Too Permissive** ❌ → Restricted ✅
   - Old: `ALLOWED_HOSTS = ['*']`
   - New: `ALLOWED_HOSTS = os.getenv('ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',')`

6. **Hardcoded SQLite Path** ❌ → Flexible Database Config ✅
   - Old: SQLite only, hardcoded path
   - New: Supports SQLite (dev) and PostgreSQL (production)

### Frontend Issues Fixed:
1. **Hardcoded API URL** ❌ → Moved to `.env` ✅
   - Old: `const API_URL = 'http://192.168.1.20:8000/api'`
   - New: `const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api'`

2. **Incomplete .gitignore** ❌ → Enhanced ✅
   - Added: `.env`, `.env.local`, `.env.production`
   - Added: `node_modules/`, lock files
   - Added: Debug logs, IDE files

---

## 📋 Environment Files Setup

### Backend Environment Files

#### `.env.local` (Development)
Use this for local development. Contains:
- `DEBUG=True`
- SQLite database
- Local API CORS settings
- Test email configuration
- Local IP addresses

#### `.env.production` (Production)
Use this for production deployment. Contains:
- `DEBUG=False`
- PostgreSQL database configuration
- Production domain CORS settings
- Secure email configuration
- Production security headers enabled

#### `.env.example`
Documentation file showing all available variables and their meanings.

### Frontend Environment Files

#### `.env.local` (Development)
```
EXPO_PUBLIC_API_URL=http://192.168.1.20:8000/api
EXPO_PUBLIC_ENV=development
EXPO_PUBLIC_DEBUG=true
```

#### `.env.production` (Production)
```
EXPO_PUBLIC_API_URL=https://your-domain.com/api
EXPO_PUBLIC_ENV=production
EXPO_PUBLIC_DEBUG=false
```

---

## 🔧 Setup Instructions

### Backend Setup

#### 1. Install Dependencies
```bash
cd Backend
pip install -r requirements.txt
```

#### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and update with your values:
```bash
cp .env.example .env.local
```

Edit `.env.local`:
- Change `EMAIL_HOST_USER` and `EMAIL_HOST_PASSWORD` to your Gmail credentials
- Update `ALLOWED_HOSTS` with your IP/domain
- Update `CORS_ALLOWED_ORIGINS` with your frontend URL

#### 3. Generate a New Secret Key (Production Only)
```bash
python manage.py shell
from django.core.management.utils import get_random_secret_key
print(get_random_secret_key())
```
Copy the output and paste it in `.env.production`

#### 4. Run Migrations
```bash
python manage.py migrate
```

#### 5. Run Development Server
```bash
python manage.py runserver 0.0.0.0:8000
```

### Frontend Setup

#### 1. Install Dependencies
```bash
cd Frontend
npm install
# or
yarn install
```

#### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your Backend API URL:
```
EXPO_PUBLIC_API_URL=http://192.168.1.20:8000/api
```

#### 3. Run Application
```bash
npm start
# or for specific platform:
npm run android
npm run ios
npm run web
```

---

## 🐛 Bugs & Issues Fixed

### 1. Missing python-dotenv Package
- **Issue**: settings.py imports `dotenv` but package wasn't in requirements
- **Status**: ✅ Fixed - Added to requirements.txt and already installed

### 2. Database Hardcoded to SQLite
- **Issue**: Production deployments need PostgreSQL support
- **Status**: ✅ Fixed - Added flexible DB_ENGINE configuration

### 3. Email Configuration Not Production-Ready
- **Issue**: Credentials hardcoded and exposed in version control
- **Status**: ✅ Fixed - Moved to environment variables with Gmail App Password support

### 4. No .gitignore in Backend
- **Issue**: Risk of committing sensitive files
- **Status**: ✅ Fixed - Created comprehensive .gitignore

### 5. API URL Hardcoded in Frontend
- **Issue**: Different URLs needed for dev/prod, hardcoding prevents deployment
- **Status**: ✅ Fixed - Now uses environment variables

### 6. CORS Configuration Not Environment-Aware
- **Issue**: Too permissive in all environments
- **Status**: ✅ Fixed - Now reads from environment with sensible defaults

---

## 📁 .gitignore Coverage

### Backend .gitignore includes:
- Python cache files (`__pycache__/`, `*.pyc`)
- Virtual environments (`venv/`, `env/`, `.venv`)
- Environment files (`.env`, `.env.local`, `.env.production`)
- Database files (`.db`, `.sqlite`, `.sqlite3`)
- IDE files (`.vscode/`, `.idea/`)
- Django logs and static files

### Frontend .gitignore includes:
- `node_modules/` (dependencies)
- Lock files (`package-lock.json`, `yarn.lock`)
- Environment files (`.env`, `.env.local`, `.env.production`)
- Debug logs (`npm-debug.log*`, `yarn-debug.log*`)
- IDE files (`.vscode/`, `.idea/`)
- Expo generated files (`.expo/`, `dist/`, `web-build/`)

---

## ✅ Checklist for Local Development

- [ ] Copy `.env.example` to `.env.local` in Backend
- [ ] Update Backend `.env.local` with your Gmail credentials
- [ ] Update Backend `.env.local` with your local IP address
- [ ] Copy `.env.example` to `.env.local` in Frontend
- [ ] Update Frontend `.env.local` with your Backend API URL
- [ ] Install Backend dependencies: `pip install -r requirements.txt`
- [ ] Install Frontend dependencies: `npm install`
- [ ] Run Backend migrations: `python manage.py migrate`
- [ ] Start Backend server: `python manage.py runserver`
- [ ] Start Frontend: `npm start`

---

## ⚠️ Important Notes

1. **Never commit .env files** - They are in `.gitignore` for a reason
2. **Gmail App Password** - If using Gmail, generate an [App Password](https://myaccount.google.com/apppasswords) instead of your main password
3. **Production Secret Key** - Always generate a new one using Django's tool
4. **PostgreSQL** - For production, update DB_ENGINE in `.env.production` and install `psycopg2-binary`
5. **HTTPS** - Enable `SECURE_SSL_REDIRECT=True` only on HTTPS-enabled servers

---

## 🚀 Deployment Guide

### Backend Deployment (Production)
1. Create `.env.production` on your server with production values
2. Set `DEBUG=False`
3. Configure PostgreSQL and update DB_* variables
4. Use a production WSGI server (Gunicorn is in requirements.txt)
5. Example: `gunicorn Backend.wsgi:application --bind 0.0.0.0:8000`

### Frontend Deployment (Production)
1. Build for your target platform using Expo
2. Ensure `.env.production` contains production API URL
3. Use EAS Build or manage native builds as needed

---

## 📞 Troubleshooting

### Backend won't start - ModuleNotFoundError: No module named 'dotenv'
- Run: `pip install python-dotenv`

### Frontend API calls fail
- Check `EXPO_PUBLIC_API_URL` in `.env.local`
- Ensure Backend is running and accessible
- Check CORS_ALLOWED_ORIGINS includes your frontend URL

### Email not sending
- Verify EMAIL_HOST_USER and EMAIL_HOST_PASSWORD in `.env.local`
- Check Gmail 2FA and create App Password
- Ensure DEBUG=False or use console backend for testing

---

## 📚 References

- [Django Environment Variables](https://docs.djangoproject.com/en/stable/howto/deployment/checklist/)
- [Expo Environment Variables](https://docs.expo.dev/build/variables/)
- [Gmail App Passwords](https://support.google.com/accounts/answer/185833)
- [Django Deployment Checklist](https://docs.djangoproject.com/en/stable/howto/deployment/checklist/)
