# 🎓⚡ UniPulse: Your Smart College Productivity Companion 📚✨

Welcome to **UniPulse** — a modern, beautifully designed **all-in-one student productivity platform** built to help college students manage their **timetable, attendance, exams, assignments, and notices** effortlessly.

No more juggling multiple apps, WhatsApp groups, or messy notebooks — UniPulse keeps your academic life **organized, visual, and stress-free**. 🎯

---

## 📚 Table of Contents
- 🌟 Overview
- 🚀 Key Features
- 🧭 User Flow
- 🎨 UI & Experience
- 📁 Project Structure
- 🛠️ Setup & Installation
- 🔑 Environment Variables
- 🚀 Deployment
- 🔒 Authentication & Security
- 🌱 Future Enhancements
- 📄 License

---

## 🌟 Overview

**UniPulse** is a full-stack web application designed specifically for college students to manage their daily academic workflow from a single dashboard.

Whether it’s tracking attendance percentages, planning exams, managing assignments, or staying updated with notices — UniPulse gives you clarity and control over your academic life. 💙

---

## 🚀 Key Features

### 🔐 Authentication & Profile
- Secure **Login / Signup** using JWT
- Persistent user sessions
- Profile management
- Auto redirect on login/logout

### 📅 Smart Timetable
- Add and manage weekly classes
- Day-wise organized timetable
- Clean, card-based UI for readability

### 📊 Attendance Tracker
- Mark attendance (Present / Absent)
- Automatic percentage calculation
- Subject-wise attendance summary

### 🧪 Exams Planner
- Add exams, midsems, endsems, quizzes
- View upcoming exams at a glance

### 📝 Assignments Manager
- Track pending & submitted assignments
- Due date management
- Mark assignments as submitted

### 📢 Notice Board
- Post and view important academic notices
- Date-wise organized announcements

### 🌗 Light / Dark Mode
- Global theme toggle
- Theme persists across sessions
- Dark-mode-tuned gradients & colors

---

## 🧭 User Flow

1️⃣ **Landing Page** – Introduction to UniPulse  
2️⃣ **Login / Signup** – Secure authentication  
3️⃣ **Dashboard** – Central productivity overview  
4️⃣ **Feature Pages** – Timetable, Attendance, Exams, Assignments, Notices  
5️⃣ **Logout** – Redirects back to landing page  

Everything is designed for **minimum friction and maximum clarity** ✨

---

## 🎨 UI & Experience

- 🎨 Premium UI with Tailwind CSS
- ✨ Glassmorphism navbar
- 🔥 Active route glow
- 🎞️ Smooth page transitions
- 📱 Fully responsive (Desktop & Mobile)
- 🌙 Carefully tuned dark-mode gradients

---

## 📁 Project Structure

UniPulse/
├── frontend/
│ ├── app/
│ │ ├── dashboard/
│ │ ├── attendance/
│ │ ├── exams/
│ │ ├── assignments/
│ │ ├── notices/
│ │ └── login/
│ ├── components/
│ ├── context/
│ ├── styles/
│ └── public/
│
├── backend/
│ ├── routes/
│ ├── models/
│ ├── middleware/
│ └── index.js
│
└── README.md


---

## 🛠️ Setup & Installation

### 📥 Clone the Repository

- git clone https://github.com/your-username/UniPulse.git
- cd UniPulse

📦 Backend Setup
- cd backend
- npm install
- npm start

💻 Frontend Setup
- cd frontend
- npm install
- npm run dev

🌐 App runs on:

- Frontend → http://localhost:3000

- Backend → http://localhost:5000

🔑 Environment Variables

Backend (.env)

- PORT=5000
- MONGO_URI=your_mongodb_connection_string
- JWT_SECRET=your_jwt_secret

Frontend (.env.local)

- NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com

🚀 Deployment

- Frontend deployed on Vercel

- Backend deployed on Render

- Database hosted on MongoDB Atlas

- Ensure environment variables are added correctly on both platforms.

🔒 Authentication & Security

- JWT-based authentication

- Protected API routes using middleware

- Token stored securely in localStorage

- Automatic session restoration

- Safe redirects for protected pages

🌱 Future Enhancements

- 🔔 Notifications & reminders

- 📈 Advanced analytics dashboard

- 📎 File uploads for assignments

- 👨‍🏫 Faculty / Admin panel

- 📱 PWA support for mobile users

📄 License

This project is licensed under the MIT License.

🚀 UniPulse — Built with ❤️ to help students stay organized, focused, and ahead in college life.


