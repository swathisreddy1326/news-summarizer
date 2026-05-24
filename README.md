# ☁️ CloudBrief — AI-Powered Daily News Summarizer

> A production-grade cloud-native application that fetches real-time news and delivers AI-generated summaries. Built for speed, scale, and intelligence.

![Tech Stack](https://img.shields.io/badge/Stack-MERN-61DAFB?style=flat-square)
![Cloud](https://img.shields.io/badge/Cloud-AWS-FF9900?style=flat-square)
![AI](https://img.shields.io/badge/AI-Claude%20API-7B2FBE?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│           React.js (Vercel CDN / S3 + CloudFront)           │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTPS
┌─────────────────────▼───────────────────────────────────────┐
│                    AWS API GATEWAY                           │
│              (Rate Limiting, Auth, Routing)                  │
└──────────┬──────────────────────────┬───────────────────────┘
           │                          │
┌──────────▼──────────┐   ┌──────────▼───────────────────────┐
│   AWS LAMBDA        │   │   Node.js / Express (EC2)         │
│  (Serverless Fns)   │   │   Auth, CRUD, Business Logic      │
│  - Email notifs     │   └──────────┬────────────────────────┘
│  - Translations     │              │
│  - Sentiment AI     │   ┌──────────▼───────────┐
└─────────────────────┘   │   MongoDB Atlas       │
                          │  (Users, News, Saves) │
┌─────────────────────┐   └───────────────────────┘
│    AWS S3 Bucket    │
│  (User avatars,     │   ┌───────────────────────┐
│   cached summaries) │   │  NewsAPI / GNews API  │
└─────────────────────┘   │  (Real-time news feed)│
                          └───────────────────────┘
```

---

## 📁 Folder Structure

```
news-summarizer/
├── frontend/                    # React.js Application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/            # Login, Signup, ProtectedRoute
│   │   │   ├── Dashboard/       # Main feed, trending, analytics
│   │   │   ├── News/            # NewsCard, NewsList, SummaryModal
│   │   │   ├── Admin/           # AdminDashboard, UserManagement
│   │   │   ├── Profile/         # UserProfile, History, Settings
│   │   │   └── Common/          # Navbar, Loader, ErrorBoundary
│   │   ├── pages/               # Route-level page components
│   │   ├── context/             # Auth, Theme, News contexts
│   │   ├── hooks/               # Custom React hooks
│   │   ├── services/            # API service layer
│   │   ├── utils/               # Helpers, constants
│   │   └── styles/              # Global CSS + theme tokens
│   └── package.json
│
├── backend/                     # Node.js + Express API
│   ├── routes/                  # API route definitions
│   ├── controllers/             # Business logic handlers
│   ├── models/                  # Mongoose schemas
│   ├── middleware/              # Auth, RBAC, error handlers
│   ├── services/                # External API integrations
│   ├── config/                  # DB, AWS, app config
│   ├── utils/                   # Helpers and utilities
│   └── server.js
│
├── aws/                         # AWS Lambda functions
│   ├── emailNotification.js
│   ├── sentimentAnalysis.js
│   └── translateSummary.js
│
├── docs/                        # Architecture & API docs
│   └── API_DOCS.md
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- AWS Account
- NewsAPI key (newsapi.org)
- Anthropic API key (for AI summaries)

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/cloudbrief.git
cd cloudbrief

# Install backend deps
cd backend && npm install

# Install frontend deps
cd ../frontend && npm install
```

### 2. Environment Setup
```bash
# Backend .env
cp .env.example backend/.env

# Fill in:
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_super_secret_key_here
NEWSAPI_KEY=your_newsapi_key
ANTHROPIC_API_KEY=your_anthropic_key
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=cloudbrief-assets
AWS_REGION=us-east-1
EMAIL_USER=your@gmail.com
EMAIL_PASS=app_password
```

### 3. Run Locally
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm start
```

App runs at: `http://localhost:3000`
API runs at: `http://localhost:5000`

---

## ☁️ AWS Deployment Steps

### Step 1: MongoDB Atlas
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create free M0 cluster
3. Add IP whitelist: `0.0.0.0/0`
4. Get connection string → add to `MONGO_URI`

### Step 2: S3 Bucket Setup
```bash
aws s3 mb s3://cloudbrief-assets --region us-east-1

# Enable public read for profile images
aws s3api put-bucket-policy --bucket cloudbrief-assets \
  --policy file://aws/s3-bucket-policy.json
```

### Step 3: Deploy Lambda Functions
```bash
cd aws
zip -r emailNotification.zip emailNotification.js
aws lambda create-function \
  --function-name CloudBrief-EmailNotification \
  --zip-file fileb://emailNotification.zip \
  --handler emailNotification.handler \
  --runtime nodejs18.x \
  --role arn:aws:iam::YOUR_ACCOUNT:role/lambda-role
```

### Step 4: API Gateway
1. AWS Console → API Gateway → Create REST API
2. Create resources: `/news`, `/auth`, `/user`
3. Link to Lambda functions + EC2
4. Deploy to stage: `prod`
5. Get invoke URL → set as `REACT_APP_API_URL`

### Step 5: Deploy Backend (EC2)
```bash
# Launch EC2 t2.micro (Ubuntu 22.04)
ssh -i key.pem ubuntu@your-ec2-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone & run with PM2
git clone https://github.com/yourusername/cloudbrief.git
cd cloudbrief/backend && npm install
npm install -g pm2
pm2 start server.js --name cloudbrief-api
pm2 startup && pm2 save
```

### Step 6: Deploy Frontend (Vercel)
```bash
npm install -g vercel
cd frontend
vercel --prod
# Set env vars in Vercel dashboard
```

---

## 🔐 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, returns JWT |
| GET | `/api/news` | ✅ | Fetch paginated news |
| GET | `/api/news/search?q=` | ✅ | Search news |
| GET | `/api/news/trending` | ✅ | Trending articles |
| POST | `/api/news/summarize` | ✅ | AI summarize article |
| POST | `/api/user/bookmark` | ✅ | Save/bookmark article |
| GET | `/api/user/bookmarks` | ✅ | Get saved articles |
| GET | `/api/user/history` | ✅ | View reading history |
| PUT | `/api/user/profile` | ✅ | Update profile |
| GET | `/api/admin/users` | 🔑 Admin | Get all users |
| GET | `/api/admin/analytics` | 🔑 Admin | Site analytics |

---

## 🎤 Viva Preparation

### Q1: What is the core problem this project solves?
**A:** Information overload — people lack time to read full articles. Our app fetches real-time news via NewsAPI and uses AI (Anthropic Claude) to generate concise 3-5 sentence summaries, reducing reading time by ~80%.

### Q2: Explain your cloud architecture.
**A:** We use a multi-tier cloud architecture on AWS:
- **S3** stores static assets (images, cached summaries)
- **Lambda** handles serverless tasks (email notifications, translation, sentiment analysis) — triggered by events, scales automatically, no server management
- **API Gateway** acts as the front door — handles authentication, rate limiting, routing to either Lambda or EC2
- **EC2** runs our persistent Node.js/Express server for stateful operations
- **MongoDB Atlas** is our managed cloud database

### Q3: Why use serverless Lambda for some features?
**A:** Lambda is ideal for event-driven, sporadic workloads like email notifications, sentiment analysis, and translation. We only pay per invocation (not 24/7 server costs), it auto-scales to thousands of concurrent executions, and requires zero server management.

### Q4: How does JWT authentication work?
**A:** On login, the server creates a signed JWT containing userId and role (user/admin), valid for 7 days. The client stores this in localStorage and sends it in every request via `Authorization: Bearer <token>`. Middleware validates the signature using `JWT_SECRET` before allowing access.

### Q5: Explain Role-Based Access Control (RBAC).
**A:** We have two roles: `user` and `admin`. The `authMiddleware` verifies the JWT, and `adminMiddleware` additionally checks `req.user.role === 'admin'`. Admin routes (user management, analytics) are completely blocked for regular users — both on the API and frontend routing level.

### Q6: How is AI summarization implemented?
**A:** When a user clicks "Summarize", the frontend sends the article URL/content to our backend. The backend calls the Anthropic API with a structured prompt: "Summarize this news article in 4 bullet points, include sentiment (positive/negative/neutral), and provide a one-line headline." The response is cached in MongoDB to avoid redundant API calls.

### Q7: How does the search functionality work?
**A:** Search uses MongoDB's full-text index on `title` and `description` fields. We create the index with `db.articles.createIndex({title:"text", description:"text"})`. Search queries use `$text: {$search: query}` with relevance scoring via `{score: {$meta:"textScore"}}`.

### Q8: What is your database schema design?
**A:** Three main collections:
- **Users**: credentials, preferences, role, bookmarks array, history array
- **Articles**: news metadata, summary, sentiment, category, timestamps
- **Analytics**: daily aggregates of views, categories, user activity

### Q9: How does S3 integration work for file uploads?
**A:** We use AWS SDK v3 with `PutObjectCommand`. The backend generates a pre-signed S3 URL (valid 5 mins), sends it to the frontend, and the browser uploads directly to S3 — bypassing our server entirely. This saves bandwidth and cost.

### Q10: How would you scale this for 1 million users?
**A:** 
1. Add Redis caching for news feeds (reduce DB queries by 90%)
2. Use CloudFront CDN for static assets globally
3. Horizontal scale EC2 behind Application Load Balancer
4. MongoDB Atlas auto-scaling or sharding
5. SQS queues for email notifications (decouple from request flow)
6. ElasticSearch for advanced news search

---

## 📊 Features Checklist

| Feature | Status |
|---------|--------|
| JWT Authentication | ✅ |
| Role-Based Access Control | ✅ |
| AI-Generated Summaries | ✅ |
| Category Filtering | ✅ |
| Full-Text Search | ✅ |
| Bookmarks/Save | ✅ |
| Dark Mode | ✅ |
| Reading History | ✅ |
| Voice Reading (TTS) | ✅ |
| Sentiment Analysis | ✅ |
| Multi-language Translation | ✅ |
| Email Notifications | ✅ |
| Admin Dashboard | ✅ |
| AWS S3 Integration | ✅ |
| AWS Lambda Functions | ✅ |
| API Gateway | ✅ |
| Responsive Design | ✅ |
| Loading Animations | ✅ |
| Error Handling | ✅ |
| Trending Analytics | ✅ |

---

## 🛠️ Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, CSS3, Framer Motion |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| AI | Anthropic Claude API |
| News | NewsAPI.org |
| Cloud | AWS (S3, Lambda, API Gateway, EC2) |
| Deployment | Vercel (frontend), AWS EC2 (backend) |
| Email | Nodemailer + Gmail SMTP |

---

## 📄 License
MIT © 2024 CloudBrief
