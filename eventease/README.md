# EventEase – Smart Event Management & Booking System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) platform for discovering live shows and events, booking multi-tier passes with showtime selection, verifying UPI Demo / Razorpay payments, generating printable QR PDF passes, and managing events through role-protected User & Admin dashboards.

## Key Features

- **Public Live Show Directory:** Hero spotlight deck, city quick-filters, 8 categories, live status tags (`Live Now`, `Fast Filling`, `Upcoming`), language & date filters, Grid/List view, and audience ratings/reviews.
- **Multi-Step Booking & Payment Verification:** Server-side price calculation, idempotent booking creation, atomic seat inventory updates, clearly labelled **Demo UPI Payment Mode** (explicit simulated success/failure without collecting PINs), and optional **Razorpay Test Mode** HMAC-SHA256 verification.
- **Digital QR Event Ticket:** Concert-style pass with booking ID, showtime, tier, QR code, and one-click PDF download.
- **User Dashboard:** Overview with Next Upcoming Pass spotlight, My Bookings, Payment History, Wishlist, Notifications, and Profile/Password management.
- **Admin Dashboard:** Recharts analytics (revenue trend, category breakdown, booking mix), full Live Shows CRUD & image upload, inline live-status toggle, Gate QR Ticket Check-In verifier, Broadcast Alerts, User & Booking management, CSV export, and Contact Message inbox.

## Technology Stack

- **Frontend:** React.js (Vite), React Router DOM, Axios, Tailwind CSS, Framer Motion, Lucide React, Recharts, `qrcode.react`, `jspdf`, `html2canvas`
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Cloudinary (optional), Razorpay (optional), Nodemailer (optional)
- **Database:** MongoDB / MongoDB Atlas

## Production Deployment Architecture

| Layer | Platform | Root Directory |
| :--- | :--- | :--- |
| React Frontend | **Netlify** | `eventease/client` |
| Express Backend | **Vercel** (Serverless) | `eventease/server` |
| Cloud Database | **MongoDB Atlas** | Managed Cluster (`MONGO_URI`) |

### 1. MongoDB Atlas Setup
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database).
2. Create a database user and allow network access (`0.0.0.0/0` for serverless Vercel IPs).
3. Copy your `mongodb+srv://...` connection string (`MONGO_URI`).

### 2. Deploy Express Backend on Vercel
1. Import `sanvitha1234/eventease` in [Vercel](https://vercel.com/).
2. Set **Root Directory** to `eventease/server`.
3. Vercel automatically uses `eventease/server/vercel.json` and `eventease/server/api/index.js`.
4. Add Environment Variables in Vercel:
   - `MONGO_URI` = your MongoDB Atlas URI
   - `JWT_SECRET` = strong random secret string
   - `JWT_EXPIRE` = `7d`
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = `https://YOUR-NETLIFY-SITE.netlify.app` (update after Netlify deploy)
   - `PAYMENT_MODE` = `demo`
   - Optional: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
5. Deploy and copy your Vercel backend URL (e.g., `https://eventease-api.vercel.app`).

### 3. Deploy React Frontend on Netlify
1. Import `sanvitha1234/eventease` in [Netlify](https://www.netlify.com/).
2. Set **Base directory** to `eventease/client`, **Build command** to `npm run build`, and **Publish directory** to `dist` (configured in `eventease/client/netlify.toml` and `public/_redirects`).
3. Add Environment Variable in Netlify:
   - `VITE_API_URL` = `https://YOUR-VERCEL-BACKEND-URL`
4. Deploy and copy your Netlify URL, then set `CLIENT_URL` in Vercel to match it and redeploy Vercel.

## Local Development

```powershell
# From workspace root
npm run seed   # Seeds local MongoDB with demo accounts & 12 live shows
npm run dev    # Runs backend (:5000) and frontend (:5173) concurrently
```

### Demo Accounts
- **Admin:** `admin@eventease.com` / `Password@123`
- **User:** `user@eventease.com` / `Password@123`
