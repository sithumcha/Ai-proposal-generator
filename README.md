# 🚀 AI Proposal Generator (ProposeAI)

An advanced, full-stack AI-powered web application designed to help freelancers and job seekers create highly tailored, high-converting proposals, cover letters, and outreach messages in seconds. Built with the **MERN stack** and powered by **Google Gemini AI**.

## ✨ Key Features

- **📄 Smart CV Parsing:** Upload your PDF resume, and the AI automatically extracts your core skills, experience level, and generates a professional bio to set up your profile.
- **🤖 Multiple Generation Types:**
  - Upwork/Fiverr Proposals (with AIDA/PAS frameworks)
  - Formal Cover Letters
  - LinkedIn Cold Outreach Messages
  - Tailored Resume Bullet Points
  - Interview Prep (5 custom Q&As based on your skills and the job description)
- **⚡ Real-Time AI Streaming:** Watch the AI write your content live with Server-Sent Events (SSE).
- **🌍 Multi-Language Support:** Full support for both English and Sinhala (සිංහල).
- **💳 Premium Plans & Credits (Stripe):** Users can purchase credits or subscribe to a PRO plan via Stripe for unlimited generations.
- **🛡️ Admin Dashboard:** Complete control panel for admins to manage users, modify subscription plans, and manually gift credits.
- **🔔 Real-Time Notifications:** Instant notifications (via Socket.io) when an admin gifts credits or upgrades a user's plan.
- **🎨 Modern, Premium UI:** Beautifully crafted with React, Tailwind CSS, and Framer Motion for smooth micro-animations, glassmorphism effects, and a seamless Dark/Light mode experience.

## 🛠️ Tech Stack

**Frontend:**
- React (Vite)
- Tailwind CSS (Styling)
- Framer Motion (Animations)
- React Router DOM (Routing)
- React-i18next (Internationalization)
- Socket.io-client (Real-time events)

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose (Database)
- Google GenAI (`@google/genai` - Gemini 2.5 Flash)
- Stripe (Payment Gateway)
- Socket.io (WebSockets)
- JWT (Authentication)
- pdf-parse (Resume parsing)

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/sithumcha/Ai-proposal-generator.git
cd Ai-proposal-generator
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` directory with the following keys:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_google_gemini_api_key
STRIPE_SECRET_KEY=your_stripe_secret_key
FRONTEND_URL=http://localhost:5173
```
Run the backend server:
```bash
node server.js
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
```
Create a `.env` file in the `frontend` directory with the following keys:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key
```
Run the frontend development server:
```bash
npm run dev
```

## 🔐 Admin Access
To access the Admin Dashboard:
1. Register a new user normally.
2. In your MongoDB database, change the `role` field of that user from `"user"` to `"admin"`.
3. Re-login, and the "Admin Dashboard" link will appear in the navigation bar.

## 📜 License
This project is licensed under the MIT License.
