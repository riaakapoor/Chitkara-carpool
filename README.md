# 🚗 Chitkara Carpool

### A Smart Student Carpooling Platform

Chitkara Carpool is a full-stack campus carpooling platform designed to make student transportation easier, more affordable, and convenient by connecting students travelling to similar destinations.

The platform allows students to coordinate shared rides, manage bookings, explore available rides, and access convenient payment options through a user-friendly interface.

---

## 📌 About the Project

Travelling to and from university can be expensive and inconvenient, especially for students who commute regularly.

Chitkara Carpool aims to solve this problem by providing a common platform where students can connect with fellow students, share rides, coordinate travel plans, and reduce transportation expenses.

The application combines a modern React-based frontend, a Node.js and Express.js backend, and a MongoDB database to provide a full-stack carpooling experience.

The repository includes both the original HTML/CSS/JavaScript frontend and the modern React frontend.

---

## ✨ Key Features

- **Student Authentication:** Registration and login functionality with secure password hashing and JWT-based authentication.
- **Ride Management:** Students can post rides and manage their ride details.
- **Find a Ride:** Browse available rides and explore travel options.
- **Seat Booking:** Request seats and manage booking information.
- **Booking Management:** Track booking requests and their statuses.
- **Student Profiles:** Manage personal profile information and profile photos.
- **Payment Interface:** Payment methods and checkout interface for ride payments.
- **QR Code Support:** QR code functionality for payment-related interactions.
- **Admin Functionality:** Administrative routes and management features.
- **Responsive Interface:** User-friendly frontend experience.
- **Database Integration:** MongoDB for storing users, rides, bookings, and payment methods.
- **REST API:** Backend functionality using Node.js and Express.js.

---

## 💳 Payment Integration

The application includes a payment and wallet interface designed to make ride payments more convenient.

Payment-related functionality includes:

- Payment method management.
- UPI and card payment interfaces.
- QR code-based payment support.
- Ride fare and seat-based checkout calculations.
- Demo/simulated payment flow for project demonstration.

**Note:** The current checkout flow is designed for demonstration. Live payment processing through Razorpay is not enabled.

---

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Frontend Tool | Vite |
| Legacy Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT), bcrypt |
| File Uploads | Multer |
| Payment Support | Razorpay package/API support, demo checkout |
| QR Code | qrcode.react |
| Version Control | Git and GitHub |

---

## 📂 Project Structure

```text
Chitkara-Carpool/
│
├── chitkara-carpool/
│   │
│   ├── frontend/                  # Original HTML/CSS/JS frontend
│   │   ├── api.js
│   │   ├── admin.html
│   │   └── Other HTML, CSS and JS files
│   │
│   ├── frontend-react/            # Modern React frontend (Vite)
│   │   ├── public/
│   │   ├── src/
│   │   │   ├── assets/
│   │   │   ├── App.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── PostRide.jsx
│   │   │   ├── RideDetails.jsx
│   │   │   ├── MyRides.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── Payment.jsx
│   │   │   └── api.js
│   │   ├── package.json
│   │   └── vite.config.js
│   │
│   ├── backend/                   # Node.js + Express.js backend
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── uploads/
│   │   │   └── profiles/
│   │   ├── server.js
│   │   ├── seed.js
│   │   ├── package.json
│   │   └── .env.example
│   │
│   ├── README.md
│   └── README-REACT-SETUP.md
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

*Note: This is a simplified overview of the project structure.*

---

## ⚙️ Installation and Setup

Follow these steps to run the project locally.

### Prerequisites

- Node.js (v18 or later recommended)
- MongoDB Community Server or MongoDB Atlas
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/riaakapoor/Chitkara-carpool.git
```

### 2. Navigate to the Project Directory

```bash
cd Chitkara-carpool/chitkara-carpool
```

### 3. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure the required environment variables, including:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/chitkara_carpool
JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=7d
```

Add other required configuration values according to your local setup.

### 4. Start MongoDB

Make sure MongoDB is installed and running, or configure your MongoDB Atlas connection.

### 5. Start the Backend Server

From the backend directory:

```bash
npm run dev
```

The backend API runs at:

`http://localhost:5000`

### 6. Start the React Frontend

Open a separate terminal:

```bash
cd Chitkara-Carpool/chitkara-carpool/frontend-react
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5181`

Keep both backend and frontend terminals running while using the application.

---

## 🔄 Application Architecture

The application follows a client-server architecture.

1. **Frontend:** React components provide the user interface and interact with backend APIs.
2. **API Layer:** HTTP requests communicate with the Express backend.
3. **Backend:** Express routes and controllers handle application logic.
4. **Authentication:** JWT middleware verifies authenticated requests and access permissions.
5. **Database:** Mongoose models interact with MongoDB to store and retrieve application data.

The backend follows an MVC-style organization using Models, Controllers, and Routes.

---

## 🎯 Project Objectives

- Provide a convenient platform for student transportation.
- Encourage ride-sharing among university students.
- Make daily commuting more affordable.
- Simplify ride discovery and booking.
- Provide convenient payment-related functionality.
- Apply full-stack web development concepts to solve a real-world problem.

---

## 🚀 Future Enhancements

- Improved ride-matching functionality.
- Real-time ride tracking.
- Live payment gateway activation.
- Enhanced notification system.
- Advanced ride recommendations.
- Further improvements to mobile responsiveness.
- Additional security and testing features.

---

## 📚 Project Documentation

For detailed setup instructions and technical documentation, refer to:

- `chitkara-carpool/README.md` – Backend and original frontend documentation.
- `chitkara-carpool/README-REACT-SETUP.md` – React frontend setup instructions.

---

## 👩‍💻 Developer

**Ria Kapoor**

**Institution:** Chitkara University  
**Project:** Chitkara Carpool  
**Domain:** Full-Stack Web Development

**GitHub Repository:**  
https://github.com/riaakapoor/Chitkara-carpool

---

*Developed as an academic project at Chitkara University.*
