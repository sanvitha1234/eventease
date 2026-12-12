# EventEase – Smart Event Management & Booking System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) event discovery, ticket booking, UPI Demo / Razorpay test-mode payment verification, digital QR PDF ticketing, and role-based dashboard platform.

## Tech Stack

- **Frontend:** React.js (Vite), React Router DOM, Axios, Tailwind CSS, Lucide React, Framer Motion, Recharts, `qrcode.react`, `jspdf`, `html2canvas`
- **Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer (local `/uploads` + optional Cloudinary), Razorpay (optional test mode), Nodemailer (optional SMTP)

## Project Structure

```text
eventease/
  client/
    src/
      components/   # Navbar, Footer, EventCard, DigitalTicket, ProtectedRoute
      context/      # AuthContext, ToastContext
      layouts/      # PublicLayout, DashboardLayout
      pages/        # Home, Explore, EventDetails, About, Contact, Login, Register, Booking/Payment/Confirmation, User & Admin Dashboards
      services/     # Axios API client & formatters
      App.jsx
      main.jsx
  server/
    config/         # MongoDB connection
    controllers/    # Auth, Events, Bookings, Payments, Users, Admin, Wishlist, Notifications, Contact
    middleware/     # JWT protect, adminOnly, Multer upload, error handlers
    models/         # User, Event, Booking, Payment, Wishlist, Notification, ContactMessage
    routes/         # /api/auth, /api/events, /api/bookings, /api/payments, /api/users, /api/admin, /api/wishlist, /api/notifications, /api/contact
    utils/          # JWT helper, notification helper, email helper, seedData.js
    server.js
    .env.example
```

## Setup & Execution Instructions

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017/eventease` or a MongoDB Atlas connection string

### 2. Backend Setup
```bash
cd eventease/server
cp .env.example .env   # On Windows PowerShell: copy .env.example .env
npm install
```
Update `server/.env` with your `MONGODB_URI` and a strong `JWT_SECRET` (optional: `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` if testing Razorpay).

Seed sample events, demo user, and admin account:
```bash
npm run seed
```

Start the backend API server:
```bash
npm run dev
```
The server runs on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd eventease/client
npm install
npm run dev
```
The Vite React app runs on `http://localhost:5173` (and proxies `/api` and `/uploads` to `http://localhost:5000`).

## Demo Accounts (Created by `npm run seed`)

- **Admin Account:** `admin@eventease.com` / `Password@123`
- **User Account:** `user@eventease.com` / `Password@123`

## Payment System Notes

- **Demo Payment Mode (Default):** Clearly labelled on the checkout screen. Never collects UPI PINs or banking passwords. Requires explicit backend verification (`Simulate Payment Success` or `Simulate Payment Failed`) before confirming a booking or generating a digital QR PDF ticket.
- **Razorpay Test Mode (Optional):** Set `PAYMENT_MODE=razorpay`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` in `server/.env` to enable server-side Razorpay order creation and HMAC-SHA256 payment signature verification.
