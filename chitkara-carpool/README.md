# 🚗 Chitkara Carpool – Full-Stack Campus Carpooling Platform

**A Smart Student Carpooling Platform for Chitkara University**

Chitkara Carpool is a full-stack web application designed to connect students travelling to similar destinations. It helps students coordinate shared rides, manage bookings, reduce transportation expenses, and make campus commuting more convenient.

The project includes a modern **React.js frontend**, a **Node.js and Express.js backend**, and a **MongoDB database**.

---

## 📌 About the Project

Travelling to and from university can be expensive and inconvenient, especially for students who commute regularly.

Chitkara Carpool provides a common platform where students can discover available rides, post their own rides, request seats, and manage their travel-related information.

The application demonstrates full-stack development concepts, including frontend component development, REST API integration, database operations, authentication, authorization, and file uploads.

---

## ✨ Key Features

### 👤 User Authentication
- Student registration and login.
- Chitkara University email validation.
- Password hashing using bcrypt.
- JWT-based authentication.
- Forgot-password and password-reset functionality.

### 🚘 Ride Management
- Post rides with pickup and destination details.
- Specify travel date, time, available seats, and fare.
- Browse available rides.
- View ride details.
- Manage posted rides.

### 🎫 Booking Management
- Request seats on available rides.
- Prevent duplicate booking requests.
- Track booking status.
- Cancel booking requests.
- Manage available seat counts.

### 👥 Profile Management
- View and update student profile information.
- Upload profile photos.
- Store profile information in MongoDB.

### 💳 Payment and Wallet Interface
- Payment method management.
- UPI and card payment interfaces.
- QR code functionality.
- Seat-based fare calculation.
- Demo/simulated checkout flow.

**Note:** The current payment flow is intended for project demonstration. Live payment processing is not enabled.

### 🛡️ Backend and Security
- Protected API routes.
- JWT authentication middleware.
- Role-based authorization.
- Ownership-based access control.
- Centralized error handling.
- File upload validation using Multer.

---

## 🖥️ Frontend Implementations

The repository contains two frontend implementations:

### 1. React Frontend (Primary Application)

Built using React.js and Vite.

The React application uses reusable components and React state management to create an interactive user interface.

Main pages include:
- Login and Signup
- Dashboard
- Post Ride
- Ride Details
- My Rides
- Profile
- Settings
- Payment

### 2. Original HTML/CSS/JavaScript Frontend

The `frontend/` directory contains the original frontend implementation using HTML, CSS, and JavaScript.

It is maintained separately from the React application.

---

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Frontend Build Tool | Vite |
| Original Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| File Uploads | Multer |
| Payment Support | Razorpay package/API support, demo checkout |
| QR Code | qrcode.react |
| Version Control | Git, GitHub |

---

## 📂 Project Structure

```text
chitkara-carpool/
│
├── frontend-react/              # Primary React frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── PostRide.jsx
│   │   ├── RideDetails.jsx
│   │   ├── MyRides.jsx
│   │   ├── Profile.jsx
│   │   ├── Settings.jsx
│   │   ├── Payment.jsx
│   │   └── api.js
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── frontend/                     # Original HTML/CSS/JS frontend
│   ├── api.js
│   └── Other HTML, CSS and JS files
│
├── backend/                      # Node.js + Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── uploads/
│   │   └── profiles/
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env.example
│
├── package.json
├── README.md
└── README-REACT-SETUP.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

- Node.js (v18 or later recommended)
- MongoDB Community Server or MongoDB Atlas
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/riaakapoor/Chitkara-carpool.git
```

### 2. Navigate to the Project

```bash
cd Chitkara-carpool/chitkara-carpool
```

### 3. Configure and Start the Backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure your local MongoDB connection and required environment variables.

Example:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/chitkara_carpool
JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=7d
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

Check the API health endpoint:

`http://localhost:5000/api/health`

### 4. Start the React Frontend

Open a second terminal:

```bash
cd Chitkara-carpool/chitkara-carpool/frontend-react
npm install
npm run dev
```

Vite displays the local frontend URL in the terminal. Usually:

`http://localhost:5181`

Keep both frontend and backend servers running while testing the application.

**Windows PowerShell users:** If PowerShell blocks `npm`, use `npm.cmd` instead.

---

## 🏗️ Application Architecture

The application follows a client-server architecture with an MVC-style backend organization.

### Frontend
React components render the user interface and manage interactive application state.

### API Communication
The frontend communicates with the backend through HTTP requests.

### Backend
Express routes receive requests and controllers handle application logic.

### Database
Mongoose models interact with MongoDB to store users, rides, bookings, and payment methods.

### Authentication and Authorization
JWT middleware verifies authenticated users, while authorization checks control access to protected operations.

### Request Flow

```text
React Frontend
      |
      v
API Requests
      |
      v
Node.js + Express Server
      |
      v
Routes and Middleware
      |
      v
Controllers
      |
      v
Mongoose Models
      |
      v
MongoDB Database
      |
      v
JSON Response to Frontend
```

---

## 🔐 Backend Functionality

The backend includes the following main modules:

| Module | Responsibility |
|---|---|
| Auth | Registration, login and password reset |
| Users | Profile management and photo uploads |
| Rides | Create, retrieve and manage rides |
| Bookings | Seat requests and booking status |
| Payments | Payment method management |
| Admin | Administrative operations |
| Middleware | Authentication, authorization and upload handling |

### Important Backend Concepts

- **JWT:** Used to authenticate users across protected API requests.
- **bcrypt:** Used to hash passwords before storing them.
- **Mongoose:** Provides schemas and database operations for MongoDB.
- **Multer:** Handles profile photo uploads.
- **Express Middleware:** Protects routes and handles requests and errors.

---

## 🎯 Project Objectives

- Make student transportation more convenient.
- Encourage ride-sharing among university students.
- Reduce individual commuting expenses.
- Simplify ride discovery and booking.
- Apply practical full-stack development concepts.
- Build a centralized platform for student travel coordination.

---

## 🚀 Future Enhancements

- Real-time ride tracking.
- Improved ride-matching algorithms.
- Live payment gateway activation.
- Enhanced notifications.
- Advanced ride recommendations.
- Further mobile responsiveness improvements.
- Automated testing and additional security enhancements.

---

## 📚 Project Documentation

For additional information, refer to:

- `README.md` – Main project overview.
- `README-REACT-SETUP.md` – React frontend setup instructions.

---

## 👩‍💻 Developer

**Ria Kapoor**

**Institution:** Chitkara University  
**Project:** Chitkara Carpool  
**Domain:** Full-Stack Web Development

**GitHub:** https://github.com/riaakapoor

**Project Repository:** https://github.com/riaakapoor/Chitkara-carpool

---

*Developed as an academic project at Chitkara University.*
