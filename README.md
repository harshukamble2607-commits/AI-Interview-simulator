# AI Interview Simulator with Camera Analysis

An AI-powered mock interview platform that simulates real interview experiences using Artificial Intelligence and real-time camera analysis. The application evaluates both the quality of interview answers and the candidate's non-verbal communication, helping users improve their interview performance.

---

## Project Overview

The AI Interview Simulator is a Final Year Project designed to provide students and job seekers with an interactive interview practice environment.

The platform can:

* Generate interview questions using AI
* Conduct mock interviews
* Analyze spoken answers
* Evaluate answer quality using an LLM
* Analyze facial expressions, eye contact, and head posture using MediaPipe
* Generate detailed interview reports
* Track interview history and progress

---

## Tech Stack

### Frontend

* React
* Vite
* Tailwind CSS
* React Router
* Axios

### Backend

* Node.js
* Express.js
* JWT Authentication

### Database

* MongoDB
* Mongoose

### AI

* LLM API (OpenAI/Gemini or equivalent)

### Computer Vision

* MediaPipe
* Web Camera API

---

## Planned Features

### Phase 1 – MVP

* User Authentication
* Dashboard
* Interview Category Selection
* AI Question Generation
* Speech-to-Text
* AI Answer Evaluation
* Interview Report

### Phase 2 – Camera Analysis

* Face Detection
* Eye Contact Tracking
* Head Pose Estimation
* Confidence Indicators
* Attention Monitoring

### Phase 3 – Advanced AI

* Resume-Based Interviews
* HR Interviews
* Technical Interviews
* Follow-up Questions
* Difficulty Levels

### Phase 4 – Enhancements

* Interview History
* Performance Analytics
* PDF Report Generation
* Company-Specific Interview Mode
* Leaderboard

---

## Project Structure

```text
ai-interview-simulator/
│
├── client/          # React Frontend
├── server/          # Express Backend
├── docs/            # Documentation
├── README.md
└── .gitignore
```

---

## High-Level Architecture

```text
                 User
                   │
                   ▼
          React Frontend
                   │
                   ▼
          Express REST API
           │             │
           ▼             ▼
       MongoDB       LLM API
                         │
                         ▼
                 AI Evaluation

Web Camera
     │
     ▼
 MediaPipe
     │
     ▼
 Behavior Analysis
     │
     ▼
 Final Interview Report
```

---

## Development Roadmap

* Project Setup
* Frontend Development
* Backend API Development
* Authentication
* Database Integration
* AI Integration
* Camera Analysis
* Report Generation
* Testing
* Deployment

---

## Goals

* Provide realistic AI-powered interview practice
* Improve communication skills
* Analyze verbal and non-verbal performance
* Help students prepare for campus placements and technical interviews

---

## Current Status

🚧 Project is under active development.

---

## Contributors

**Harshvardhan Kamble**

Final Year Computer Science Student

---

## License

This project is developed for educational purposes as a Final Year Project.
