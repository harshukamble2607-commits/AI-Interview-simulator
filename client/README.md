# ⚛️ AI Interview Simulator – Frontend

The frontend of the **AI Interview Simulator with Real-Time Behavioral Analytics** is built using **React** and **Vite** to deliver a fast, responsive, and modern user experience.

This application enables candidates to participate in AI-powered mock interviews, interact with real-time interview sessions, and receive comprehensive feedback based on both verbal and non-verbal communication.

---

# 🚀 Tech Stack

| Technology     | Purpose                                                |
| -------------- | ------------------------------------------------------ |
| React          | Component-based UI development                         |
| Vite           | Lightning-fast development server and optimized builds |
| Tailwind CSS   | Utility-first styling framework                        |
| React Router   | Client-side routing                                    |
| Axios          | HTTP client for backend communication                  |
| Context API    | Global state management                                |
| MediaPipe      | Real-time face and eye tracking                        |
| Web Speech API | Speech recognition and transcription                   |

---

# 📁 Project Structure

```text
src/
│
├── assets/          # Images, icons, fonts
├── components/      # Reusable UI components
│   ├── common/
│   ├── layout/
│   └── ui/
│
├── context/         # Global application state
├── features/        # Feature-based modules
│   ├── auth/
│   ├── dashboard/
│   ├── interview/
│   └── report/
│
├── hooks/           # Custom React hooks
├── pages/           # Route-level pages
├── routes/          # Route configuration
├── services/        # API communication
├── styles/          # Global styles
├── utils/           # Utility functions
│
├── App.jsx
└── main.jsx
```

---

# ✨ Features

* Responsive user interface
* Authentication screens
* Dashboard
* AI interview interface
* Webcam integration
* Microphone integration
* Live speech transcription
* Real-time behavioral analytics
* Interview report visualization
* Progress tracking

---

# 🏗️ Development Workflow

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Run ESLint:

```bash
npm run lint
```

---

# 🎯 Design Principles

This frontend follows modern React development practices:

* Component-based architecture
* Feature-first folder organization
* Reusable UI components
* Separation of concerns
* Clean code principles
* Responsive design
* Accessibility-aware development
* Scalable project structure

---

# 🌐 Frontend Responsibilities

The frontend is responsible for:

* Rendering the user interface
* Managing client-side routing
* Capturing webcam and microphone streams
* Displaying interview questions
* Sending user responses to the backend
* Showing AI-generated feedback
* Rendering behavioral analytics
* Managing authentication state

Business logic, AI evaluation, authentication, and database operations remain on the backend.

---

# 📌 Development Status

🚧 This frontend is currently under active development as part of the Final Year Project.

New features are added incrementally following industry-standard Git workflows and clean architecture principles.

---

# 📄 License

This project is intended for educational and learning purposes.
