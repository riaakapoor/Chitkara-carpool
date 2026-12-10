# Chitkara Carpool 🚗

### Full-Stack Campus Carpooling Platform

Chitkara Carpool is a campus-focused ride-sharing platform designed to help Chitkara University students connect with fellow students, share rides, reduce travel expenses, and make commuting easier.

## Project Overview

The project contains two frontend implementations and a backend:

- **React Frontend:** Modern user interface built with React and Vite.
- **Legacy Frontend:** Original implementation using HTML, CSS and JavaScript.
- **Backend:** REST API built with Node.js and Express.js.
- **Database:** MongoDB with Mongoose.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Legacy UI | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| File Uploads | Multer |
| Version Control | Git and GitHub |

## Repository Structure

```text
Chitkara-Carpool/
│
├── chitkara-carpool/
│   ├── frontend/              # Original HTML/CSS/JS frontend
│   ├── frontend-react/        # React + Vite frontend
│   │   ├── public/
│   │   ├── src/
│   │   ├── package.json
│   │   └── vite.config.js
│   │
│   ├── backend/               # Node.js + Express backend
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── server.js
│   │   └── package.json
│   │
│   ├── README.md
│   └── README-REACT-SETUP.md
│
├── .gitignore
├── package.json
└── README.md
```

## Main Features

- Student registration and login.
- Ride posting and ride discovery.
- Ride booking and seat management.
- Student profile management.
- Payment method interface.
- Backend APIs and database integration.
- Admin functionality.
- Profile photo upload.

## Getting Started

### Prerequisites

- Node.js
- MongoDB Community Server or MongoDB Atlas
- Git
- Visual Studio Code

### 1. Clone the repository

```bash
git clone https://github.com/riaakapoor/Chitkara-carpool.git
```

### 2. Start the Backend

```bash
cd Chitkara-carpool/chitkara-carpool/backend
npm install
```

Configure your environment variables using `.env.example`, then run:

```bash
npm run dev
```

### 3. Start the React Frontend

Open another terminal:

```bash
cd Chitkara-Carpool/chitkara-carpool/frontend-react
npm install
npm run dev
```

Open the local URL displayed by Vite in the terminal, usually:

`http://localhost:5173`

Keep the backend and frontend terminals running while using the application.

## Project Documentation

For detailed setup instructions and backend documentation, refer to:

- `chitkara-carpool/README.md`
- `chitkara-carpool/README-REACT-SETUP.md`

## Academic Project

**Project:** Chitkara Carpool  
**Institution:** Chitkara University  
**Domain:** Full-Stack Web Development

