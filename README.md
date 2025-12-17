# Smart Dress Recommendation System

A production-quality, rule-based recommendation system that suggests dresses based on user measurements, style preferences, occasion, and budget.

## 🎯 Project Overview

This system provides personalized dress recommendations using a sophisticated rule-based engine (no AI/ML). It considers multiple factors:

- **User Measurements**: Bust, waist, hip, height
- **Budget Constraints**: Find dresses within price range
- **Occasion**: Casual, party, formal, festive, etc.
- **Color Preferences**: Match user's preferred colors
- **Style Preferences**: Match style tags
- **Fit Calculation**: Deterministic measurement matching

## 🏗️ Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **JavaScript** - Programming language
- **Tailwind CSS** - Utility-first styling
- **React Router** - Client-side routing
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **JavaScript (ES Modules)** - Programming language
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Database
- **MongoDB** - NoSQL database


### Installation

#### 1. Clone Repo

#### 2. Setup Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env file with your configuration
# Make sure MongoDB is running on localhost:27017
```

**Backend .env Configuration:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/smart-dress-recommendation
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
ADMIN_EMAIL=admin@smartdress.com
ADMIN_PASSWORD=Admin@123
```

#### 3. Setup Frontend

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env
```

**Frontend .env Configuration:**
```env
VITE_API_URL=http://localhost:5000/api
```

### Running the Application

#### Start MongoDB

Make sure MongoDB is running:

#### Start Backend Server

```bash
# In the backend directory
cd backend
npm run dev
```

The backend will start on **http://localhost:5000**

Expected output:
```
🚀 Server running in development mode on port 5000
📍 Health check: http://localhost:5000/api/health
✅ MongoDB Connected: localhost
📊 Database: smart-dress-recommendation
```

#### Start Frontend Development Server

```bash
# In the frontend directory (new terminal)
cd frontend
npm run dev
```

The frontend will start on **http://localhost:3000**

Expected output:
```
VITE v5.0.8  ready in 500 ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

## 📦 Available Scripts

### Backend Scripts

```bash
npm run dev      # Start development server with nodemon (auto-reload)
npm start     # Start production server
npm run seed - loads the dummy data.    # Seed database with sample data
```
