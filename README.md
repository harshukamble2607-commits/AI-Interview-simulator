# 🚀 AI Interview Simulator with Real-Time Behavioral Analytics

> **An AI-powered mock interview platform that evaluates both technical responses and non-verbal communication using Large Language Models (LLMs) and Computer Vision.**

This project is as 3rd Year Computer Science capstone built to simulate modern AI-assisted interviews used by technology companies. It provides candidates with realistic interview practice, personalized feedback, and behavioral analytics to help them improve interview performance.

---

## 📖 Overview

Traditional mock interviews usually focus only on the correctness of answers. Modern hiring processes, however, also evaluate communication, confidence, eye contact, and overall presentation.

The AI Interview Simulator recreates this experience by combining:

* 🤖 AI-generated interview questions
* 🎙️ Speech-to-text transcription
* 🧠 LLM-based answer evaluation
* 📷 Real-time camera analysis
* 📊 Performance reports and analytics

The platform acts as an intelligent interview coach rather than a simple chatbot.

---

# 🎯 Problem Statement

Many students struggle during technical and HR interviews because they receive little or no objective feedback after practicing.

Common challenges include:

* Lack of realistic interview practice
* No interviewer to evaluate responses
* Poor awareness of body language
* Weak communication structure
* Limited insight into strengths and weaknesses

---

# 💡 Solution

The platform simulates a real interview by combining conversational AI with real-time behavioral analysis.

During an interview, the system:

1. Generates interview questions using AI.
2. Records spoken responses.
3. Converts speech into text.
4. Evaluates answers using an LLM.
5. Tracks eye contact, head movement, and posture using MediaPipe.
6. Generates a detailed performance report with actionable suggestions.

---

# ✨ Key Features

## 🎤 AI Interview Engine

* AI-generated interview questions
* Technical, HR, and behavioral interview modes
* Dynamic follow-up questions
* Difficulty-based interview sessions

---

## 🧠 AI Evaluation

* Semantic answer evaluation
* Technical correctness scoring
* Communication assessment
* Personalized improvement suggestions

---

## 📷 Real-Time Behavioral Analysis

* Face detection
* Eye-contact tracking
* Head pose estimation
* Posture monitoring
* Attention analysis
* Confidence indicators

---

## 📊 Performance Dashboard

* Interview history
* Overall score
* AI feedback
* Behavioral analytics
* Progress tracking

---

# 🏗️ System Architecture

```text
                 User
                    │
                    ▼
            React Frontend
                    │
                    ▼
           Express REST API
          ┌─────────┴─────────┐
          │                   │
          ▼                   ▼
      MongoDB            LLM API
                              │
                              ▼
                     AI Answer Evaluation

Web Camera
     │
     ▼
MediaPipe Vision
     │
     ▼
Behavior Analysis
     │
     ▼
Comprehensive Interview Report
```

---

# ⚙️ Tech Stack

## Frontend

* React
* Vite
* Tailwind CSS
* React Router
* Axios

## Backend

* Node.js
* Express.js
* JWT Authentication

## Database

* MongoDB
* Mongoose

## Artificial Intelligence

* OpenAI / Google Gemini API
* Prompt Engineering

## Computer Vision

* MediaPipe Face Mesh
* Iris Tracking
* Head Pose Estimation

---

# 📂 Project Structure

```text
ai-interview-simulator/

client/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── features/
│   ├── hooks/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── styles/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
│
server/
│
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
├── utils/
├── app.js
└── server.js
│
docs/
README.md
```

---

# 🔄 Application Workflow

```text
User Login
      │
      ▼
Select Interview Type
      │
      ▼
AI Generates Question
      │
      ▼
User Answers
      │
      ├──────────────► Speech-to-Text
      │
      └──────────────► Camera Analysis
                        │
                        ▼
                 MediaPipe Processing
                        │
                        ▼
             Behavioral Feature Extraction
                        │
                        ▼
             AI Evaluation & Scoring
                        │
                        ▼
          Comprehensive Interview Report
```

---

# 🛣️ Development Roadmap

## ✅ Phase 1 — Foundation

* Project setup
* React application
* Express backend
* Authentication
* Database integration

---

## 🚧 Phase 2 — Core Interview Engine

* AI question generation
* Speech-to-text pipeline
* AI answer evaluation
* Interview scorecard

---

## 🚧 Phase 3 — Behavioral Analytics

* Webcam integration
* Face tracking
* Eye-contact analysis
* Head pose estimation
* Confidence indicators

---

## 📅 Phase 4 — Advanced Features

* Resume-based interviews
* Company-specific interview modes
* Coding interviews
* PDF report generation
* Progress analytics
* Leaderboard

---

# 📈 Future Enhancements

* Docker support
* CI/CD pipeline
* Role-based dashboards
* Redis caching
* WebSocket-based live interviews
* Multi-language support
* Mobile responsiveness
* Admin analytics portal

---

# 🚀 Installation

```bash
git clone <repository-url>

cd ai-interview-simulator

cd client
npm install

cd ../server
npm install
```

---

# 🔑 Environment Variables

```env
MONGODB_URI=
JWT_SECRET=
LLM_API_KEY=
```

---

# 📸 Screenshots

Screenshots and demo GIFs will be added as development progresses.

---

# 🎥 Demo

A complete demonstration video will be included after the MVP is completed.

---

# 🎯 Learning Objectives

This project demonstrates practical implementation of:

* Full-Stack Web Development
* REST API Design
* Authentication & Authorization
* React Architecture
* Database Design
* AI Integration
* Computer Vision
* Real-Time Analytics
* Clean Code Principles
* Software Engineering Best Practices

---

# 👨‍💻 Developed By

**Harshvardhan Kamble**

Final Year Computer Science Engineering Student

**Areas of Interest**

* Full-Stack Development
* Artificial Intelligence
* Machine Learning
* Product Engineering
* Software Architecture

---

# 📄 License

This project is developed as a Final Year Capstone Project for academic and learning purposes.

---

## ⭐ Acknowledgements

Special thanks to the open-source community and the creators of React, Node.js, MongoDB, MediaPipe, and modern LLM technologies for enabling developers to build intelligent applications.
