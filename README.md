# CodeInterview — Real-Time Collaborative Code Interview Platform

A full-stack MERN application for real-time collaborative coding interviews.
Built with **React + Vite**, **Node.js + Express**, **Socket.IO**, **MongoDB**, and **Monaco Editor**.
Code execution powered by Judge0 (free, no API key required).

---

## Project Structure

```
interview_platform/
├── backend/
│   ├── controllers/
│   │   ├── runController.js     # Judge0 execution logic (multi-language)
│   │   └── sessionController.js # Room CRUD
│   ├── models/
│   │   └── Session.js           # roomId, code, language, updatedAt
│   ├── routes/
│   │   ├── run.js               # POST /run
│   │   └── sessions.js          # GET/POST /api/sessions
│   ├── db.js                    # MongoDB connection
│   ├── server.js                # Express + Socket.IO server
│   ├── .env                     # PORT, MONGO_URI
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Sidebar.jsx      # Room list, new room, identity
    │   │   ├── TopBar.jsx       # Room ID, lang picker, run button
    │   │   ├── CodeEditor.jsx   # Monaco Editor wrapper
    │   │   └── OutputPanel.jsx  # Terminal-style output (VT323 font)
    │   ├── App.jsx              # App root: join modal + socket logic
    │   ├── socket.js            # Shared Socket.IO instance
    │   ├── constants.js         # Languages, default code, backend URL
    │   ├── main.jsx
    │   └── index.css            # Tailwind + Google Fonts + animations
    ├── .env                     # VITE_BACKEND_URL
    ├── tailwind.config.js
    └── package.json
```

---

## Prerequisites

- **Node.js** 18+
- **MongoDB** running locally (`mongod`)

---

## Quick Start

### 1. Start MongoDB

```bash
mongod
```

### 2. Start the Backend

```bash
cd backend
npm install
npm run dev   # Uses nodemon for auto-restart
```

Server starts at → `http://localhost:5000`

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev   # Vite dev server
```

App opens at → `http://localhost:5173`

---

## How to Use

1. **Open** `http://localhost:5173` in your browser
2. **Enter your name**, choose a role (**Interviewer** or **Candidate**), optionally paste a Room ID
3. Click **Join Session** — a new room is created if no Room ID entered
4. **Share the Room ID** with others so they can join the same session
5. **Code together** — changes sync in real time via WebSocket
6. **Run Code** — click the "Run Code" button to execute via Judge0
7. **Switch languages** from the dropdown — syncs language for everyone in the room

---

## Supported Languages

| Language   | Runtime        |
|------------|---------------|
| JavaScript | Node.js        |
| TypeScript | TypeScript     |
| Python 3   | CPython 3.11   |
| C++        | GCC            |
| C          | GCC            |
| Java       | OpenJDK        |
| Go         | Go             |
| Rust       | Rust           |

---

## Environment Variables

### Backend `backend/.env`
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/interview
```

### Frontend `frontend/.env`
```
VITE_BACKEND_URL=http://localhost:5000
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/run` | Execute code via Judge0 |
| `GET`  | `/api/sessions` | List all rooms |
| `GET`  | `/api/sessions/:roomId` | Get code/language for room |
| `POST` | `/api/sessions/:roomId` | Save code/language for room |

## Socket.IO Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `join_room` | client → server | `{roomId, username, role}` |
| `code_change` | client → server | `{roomId, code}` |
| `language_change` | client → server | `{roomId, language}` |
| `code_update` | server → clients | `code` (string) |
| `language_update` | server → clients | `language` (string) |
| `session_loaded` | server → client | `{code, language}` |
| `users_update` | server → clients | `[{socketId, username, role}]` |
