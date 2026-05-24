# 🚀 CloudBrief — Complete Setup Guide
# READ THIS TOP TO BOTTOM. DO EVERY STEP IN ORDER.

=======================================================
PART 1 — WHAT YOU NEED TO INSTALL FIRST (Prerequisites)
=======================================================

Before starting, install these on your computer:

1. Node.js (v18 or higher)
   → Download: https://nodejs.org
   → After install, verify: open terminal → type: node --version
   → You should see: v18.x.x or higher

2. Git
   → Download: https://git-scm.com
   → Verify: git --version

3. VS Code (code editor)
   → Download: https://code.visualstudio.com

That's it. MongoDB runs in the cloud (free), no local install needed.

=======================================================
PART 2 — GET YOUR FREE API KEYS (takes ~10 minutes)
=======================================================

You need 3 free API keys. Get them NOW before coding.

─── API KEY 1: MongoDB Atlas (Free Database) ──────────
1. Go to: https://cloud.mongodb.com
2. Click "Try Free" → Sign up with Google or email
3. Choose "Free" plan (M0 Sandbox)
4. Select any region (closest to you)
5. Click "Create Cluster"
6. Wait 2 minutes for cluster to create
7. On left sidebar → "Database Access" → "Add New Database User"
   - Username: cloudbrief_user
   - Password: Click "Autogenerate" → COPY AND SAVE THIS PASSWORD
   - Role: "Read and write to any database"
   - Click "Add User"
8. On left sidebar → "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click Confirm
9. On left sidebar → "Database" → Click "Connect"
   - Choose "Connect your application"
   - Driver: Node.js, Version: 5.5 or later
   - COPY the connection string. It looks like:
     mongodb+srv://cloudbrief_user:PASSWORD@cluster0.xxxxx.mongodb.net/
   - Replace <password> with your actual password
   - Add "cloudbrief" at the end: ...mongodb.net/cloudbrief?retryWrites=true&w=majority
   - SAVE this full string — this is your MONGO_URI

─── API KEY 2: NewsAPI (Free News Feed) ───────────────
1. Go to: https://newsapi.org/register
2. Sign up with your email
3. Verify your email
4. Go to: https://newsapi.org/account
5. COPY your API key (looks like: a1b2c3d4e5f6789...)
6. SAVE it — this is your NEWSAPI_KEY
NOTE: Free plan = 100 requests/day, developer use only (no production)

─── API KEY 3: Anthropic API (AI Summaries) ───────────
1. Go to: https://console.anthropic.com
2. Sign up / log in
3. Go to "API Keys" in left sidebar
4. Click "Create Key"
5. Name it: cloudbrief
6. COPY the key (starts with: sk-ant-...)
7. SAVE it — this is your ANTHROPIC_API_KEY
NOTE: You get $5 free credit. Each summary costs ~$0.001, so ~5000 free summaries

=======================================================
PART 3 — PROJECT SETUP (follow exactly)
=======================================================

STEP 1: Open your terminal (Command Prompt on Windows, Terminal on Mac)

STEP 2: Navigate to where you want the project:
   cd Desktop
   (or wherever you want the folder)

STEP 3: The project folder is named "news-summarizer"
   You already have it. Open it in VS Code:
   code news-summarizer
   (if that doesn't work: Open VS Code → File → Open Folder → select news-summarizer)

STEP 4: Open VS Code terminal (View → Terminal) and run:

   ── Setup Backend ──────────────────────────────────
   cd backend
   npm install

   This installs: express, mongoose, axios, jwt, bcrypt, anthropic SDK, etc.
   Wait for it to finish (takes 1-2 minutes)

   ── Setup Frontend ─────────────────────────────────
   cd ../frontend
   npm install

   Wait for it to finish (takes 2-3 minutes)

=======================================================
PART 4 — CONFIGURE ENVIRONMENT VARIABLES
=======================================================

Environment variables = secret keys your app needs to work.
NEVER commit these to GitHub.

STEP 1: Set up backend .env file
   In VS Code, go to backend folder
   Copy .env.example → rename copy to .env
   (In terminal: cd backend && cp .env.example .env)

STEP 2: Open backend/.env and fill in YOUR values:

   NODE_ENV=development
   PORT=5000
   FRONTEND_URL=http://localhost:3000

   MONGO_URI=                ← paste your MongoDB connection string from Part 2
   JWT_SECRET=               ← type ANY random 32+ character string, e.g.:
                               mySecretKey2024CloudBriefProject123456
   NEWSAPI_KEY=              ← paste your NewsAPI key from Part 2
   ANTHROPIC_API_KEY=        ← paste your Anthropic key from Part 2

   # Leave AWS blank for now (we'll fill later)
   AWS_ACCESS_KEY_ID=
   AWS_SECRET_ACCESS_KEY=
   AWS_REGION=us-east-1
   AWS_S3_BUCKET=cloudbrief-assets

   # Leave email blank for now
   EMAIL_USER=
   EMAIL_PASS=

STEP 3: Set up frontend .env file
   In VS Code, go to frontend folder
   Copy .env.example → rename copy to .env
   (In terminal: cd ../frontend && cp .env.example .env)

   Open frontend/.env:
   REACT_APP_API_URL=http://localhost:5000/api
   (leave the Lambda URLs blank for now)

=======================================================
PART 5 — CREATE ADMIN ACCOUNT (run seed script)
=======================================================

STEP 1: In terminal, make sure you're in the backend folder:
   cd backend   (if not already there)

STEP 2: Run the seed script:
   node seed.js

STEP 3: You should see:
   ✅ Admin created!
      Email:    admin@cloudbrief.com
      Password: password123
   ✅ Test user created!
   🎉 Seed complete!

=======================================================
PART 6 — RUN THE PROJECT LOCALLY
=======================================================

You need TWO terminals open at the same time.

─── Terminal 1: Start Backend ─────────────────────────
   cd news-summarizer/backend
   npm run dev

   You should see:
   🚀 CloudBrief API → http://localhost:5000
   ✅ MongoDB connected

─── Terminal 2: Start Frontend ────────────────────────
   cd news-summarizer/frontend
   npm start

   Browser opens automatically at: http://localhost:3000

─── Test it works ─────────────────────────────────────
1. App loads in browser → you see login page ✅
2. Click "Create one free" → sign up with any email ✅
3. You land on the news dashboard ✅
4. Click any article's "AI Summary" button ✅
5. Summary appears with bullet points ✅

If there are errors, check:
- Is your MONGO_URI correct in .env?
- Is your NEWSAPI_KEY correct in .env?
- Is your ANTHROPIC_API_KEY correct in .env?
- Are both terminals running (backend + frontend)?

=======================================================
PART 7 — TEST ALL FEATURES
=======================================================

Go through each feature and test it:

☐ Login/Signup (auth works)
☐ Browse news by category (click category pills)
☐ Search for news (type in search bar, press Enter)
☐ AI Summary (click "AI Summary" on any card)
☐ Voice reading (in summary modal, click "Read Aloud")
☐ Bookmark an article (click bookmark icon)
☐ View bookmarks (user menu → Bookmarks)
☐ View history (user menu → History)
☐ Dark mode (click moon/sun icon in navbar)
☐ Profile settings (user menu → Profile)
☐ Admin panel (login as admin@cloudbrief.com / password123)
   → View analytics, manage users, change roles

=======================================================
PART 8 — AWS SETUP (Cloud Deployment)
=======================================================

This section covers AWS services: S3 (file storage),
Lambda (serverless functions), API Gateway.

─── Step 8.1: Create AWS Account ──────────────────────
1. Go to: https://aws.amazon.com
2. Click "Create an AWS Account"
3. Enter email, account name
4. Add credit card (required but free tier won't charge you)
5. Verify phone number
6. Choose "Free" support plan

─── Step 8.2: Create IAM User ─────────────────────────
(Never use root account for API keys)
1. AWS Console → search "IAM" → open IAM
2. Left sidebar → "Users" → "Create user"
3. Username: cloudbrief-dev
4. Click Next → Attach policies directly
5. Search and check these policies:
   ✅ AmazonS3FullAccess
   ✅ AWSLambdaFullAccess
   ✅ AmazonAPIGatewayAdministrator
6. Click "Create user"
7. Click on the user → "Security credentials" tab
8. "Access keys" → "Create access key"
9. Use case: "Application running outside AWS"
10. COPY both:
    Access Key ID → paste into AWS_ACCESS_KEY_ID in .env
    Secret Access Key → paste into AWS_SECRET_ACCESS_KEY in .env

─── Step 8.3: Create S3 Bucket ────────────────────────
1. AWS Console → search "S3" → open S3
2. Click "Create bucket"
3. Bucket name: cloudbrief-assets-[yourname] (must be globally unique)
   Example: cloudbrief-assets-john2024
4. Region: us-east-1 (or closest to you)
5. Uncheck "Block all public access"
6. Check the warning checkbox
7. Click "Create bucket"
8. Click your bucket → "Permissions" tab
9. Scroll to "Bucket policy" → Edit → Paste this:
   (Replace YOUR-BUCKET-NAME with your actual bucket name)

{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "PublicReadForAvatars",
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/avatars/*"
  }]
}

10. Save → Update AWS_S3_BUCKET in backend/.env with your bucket name

─── Step 8.4: Deploy Lambda Functions ─────────────────
1. AWS Console → search "Lambda" → open Lambda
2. Click "Create function"
3. Function name: CloudBrief-EmailNotification
4. Runtime: Node.js 18.x
5. Click "Create function"
6. In "Code source" tab, paste the code from aws/lambda.js
   (only the emailNotification exports.handler section)
7. "Configuration" tab → "Environment variables" → Add:
   EMAIL_USER = your Gmail
   EMAIL_PASS = your Gmail app password
   FRONTEND_URL = http://localhost:3000
8. Deploy (orange Deploy button)
9. Repeat for sentimentAnalysis and translateSummary functions

─── Step 8.5: API Gateway ─────────────────────────────
1. AWS Console → search "API Gateway" → open it
2. Create API → REST API → Build
3. API name: CloudBrief-API
4. Create resource: /translate
5. Create method: POST → Lambda Function → CloudBrief-TranslateSummary
6. Actions → Deploy API → New Stage: prod
7. Copy the Invoke URL
8. Paste into frontend/.env:
   REACT_APP_LAMBDA_TRANSLATE_URL=https://xxx.execute-api.us-east-1.amazonaws.com/prod/translate

=======================================================
PART 9 — DEPLOY TO PRODUCTION
=======================================================

─── Deploy Frontend to Vercel (FREE) ──────────────────
1. Go to: https://vercel.com → Sign up with GitHub
2. Install Vercel CLI: npm install -g vercel
3. In terminal, go to frontend folder:
   cd news-summarizer/frontend
4. Run: vercel
5. Follow prompts (say yes to everything)
6. When asked for environment variables, add:
   REACT_APP_API_URL = your backend URL (from EC2 below)
7. Your frontend is live at: https://cloudbrief-xxx.vercel.app

─── Deploy Backend to Railway (FREE, easier than EC2) ─
1. Go to: https://railway.app → Sign up with GitHub
2. "New Project" → "Deploy from GitHub repo"
3. Select your repo → Select the backend folder
4. Add all environment variables (same as your .env)
5. Railway auto-detects Node.js and deploys
6. Get your deployment URL → use as REACT_APP_API_URL in Vercel

─── OR Deploy Backend to AWS EC2 ──────────────────────
1. AWS Console → EC2 → Launch Instance
2. Name: cloudbrief-backend
3. AMI: Ubuntu 22.04 LTS (Free tier eligible)
4. Instance type: t2.micro (free tier)
5. Key pair: Create new → Download .pem file → KEEP IT SAFE
6. Security group: Allow SSH (22), HTTP (80), Custom TCP (5000)
7. Launch Instance
8. Connect: ssh -i your-key.pem ubuntu@YOUR-EC2-IP
9. Run these commands on EC2:
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs git
   git clone https://github.com/YOUR_USERNAME/cloudbrief.git
   cd cloudbrief/backend
   nano .env  ← add all your env variables
   npm install
   npm install -g pm2
   pm2 start server.js --name cloudbrief-api
   pm2 startup
   pm2 save
10. Your API is live at: http://YOUR-EC2-IP:5000

=======================================================
PART 10 — PUSH TO GITHUB
=======================================================

1. Create account at: https://github.com (if you don't have one)
2. Create new repository: "cloudbrief-news-summarizer"
3. In terminal (from project root):
   git init
   git add .
   git commit -m "Initial commit - CloudBrief News Summarizer"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/cloudbrief-news-summarizer.git
   git push -u origin main

IMPORTANT: Make sure .env files are in .gitignore
Create .gitignore in project root:
   echo "node_modules/\n.env\n*.pem\nbuild/\ndist/" > .gitignore

=======================================================
PART 11 — COMMON ERRORS & FIXES
=======================================================

ERROR: "Cannot connect to MongoDB"
FIX: Check MONGO_URI in .env. Make sure password has no @ symbols.
     MongoDB Atlas → Network Access → Allow 0.0.0.0/0

ERROR: "NewsAPI request failed"
FIX: Check NEWSAPI_KEY. Free plan only works on localhost, not production.
     For production, upgrade NewsAPI plan or use GNews API.

ERROR: "Anthropic API error"
FIX: Check ANTHROPIC_API_KEY. Make sure you have API credits.

ERROR: "CORS error" in browser
FIX: In backend .env, set FRONTEND_URL to your exact frontend URL
     Example: FRONTEND_URL=http://localhost:3000

ERROR: npm install fails
FIX: Delete node_modules folder and package-lock.json, then run npm install again

ERROR: Port already in use
FIX: Kill the process using the port:
     Mac/Linux: kill -9 $(lsof -ti:5000)
     Windows: netstat -ano | findstr :5000 → taskkill /PID xxxx /F

=======================================================
PART 12 — PROJECT FOLDER STRUCTURE EXPLAINED
=======================================================

news-summarizer/
│
├── frontend/                    React.js application
│   ├── public/
│   │   └── index.html          ← HTML template (don't edit much)
│   ├── src/
│   │   ├── index.js            ← React entry point (don't edit)
│   │   ├── App.js              ← ALL pages + components (main file)
│   │   ├── context/
│   │   │   ├── AuthContext.js  ← Login state, user data
│   │   │   ├── ThemeContext.js ← Dark/light mode
│   │   │   └── index.js        ← Exports both contexts
│   │   ├── services/
│   │   │   └── api.js          ← All API calls to backend
│   │   └── styles/
│   │       └── global.css      ← ALL styling, design tokens
│   ├── .env                    ← Frontend environment variables
│   └── package.json            ← Dependencies list
│
├── backend/                     Node.js + Express API
│   ├── server.js               ← Main server, starts everything
│   ├── .env                    ← Backend secrets (NEVER share)
│   ├── seed.js                 ← Creates admin account
│   ├── models/
│   │   ├── User.js             ← User database schema
│   │   └── Article.js          ← Article + summary schema
│   ├── controllers/
│   │   ├── authController.js   ← Login, signup logic
│   │   ├── newsController.js   ← Fetch news, AI summary logic
│   │   ├── userController.js   ← Profile, bookmarks, history
│   │   ├── adminController.js  ← Admin: users, analytics
│   │   └── index.js            ← Exports all controllers
│   ├── routes/
│   │   ├── auth.js             ← /api/auth/* routes
│   │   ├── news.js             ← /api/news/* routes
│   │   ├── user.js             ← /api/user/* routes
│   │   └── admin.js            ← /api/admin/* routes
│   └── middleware/
│       ├── auth.js             ← JWT verification
│       └── errorHandler.js     ← Global error handling
│
└── aws/
    └── lambda.js               ← 3 Lambda functions (email, translate, sentiment)

=======================================================
QUICK REFERENCE — COMMANDS
=======================================================

Start backend:   cd backend && npm run dev
Start frontend:  cd frontend && npm start
Seed database:   cd backend && node seed.js
Build frontend:  cd frontend && npm run build

Admin login:     admin@cloudbrief.com / password123
Test user login: user@cloudbrief.com / password123
