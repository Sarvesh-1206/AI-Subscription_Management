# Real-Time Subscription Manager

A full-stack MERN application that tracks recurring bills, uses AI to parse receipts, and sends real-time browser notifications when payments are due.

## Features

- 🔐 **User Authentication** - Secure JWT-based authentication with HTTP-only cookies
- 📊 **Dashboard** - Beautiful dark-themed dashboard with statistics and charts
- 🔔 **Real-Time Notifications** - Socket.io powered notifications for upcoming bills
- 🤖 **AI Receipt Parsing** - Google Gemini 1.5 Flash integration for automatic receipt parsing
- ⏰ **Automated Reminders** - Node-cron service that checks for upcoming bills daily
- 💳 **Subscription Management** - Full CRUD operations for subscriptions
- 📈 **Analytics** - Visual charts showing spending by category and upcoming bills

## Tech Stack

### Backend
- Node.js & Express
- MongoDB with Mongoose
- Socket.io for real-time communication
- Node-cron for scheduled tasks
- Google Gemini AI for receipt parsing
- JWT & BcryptJS for authentication

### Frontend
- React with Vite
- Tailwind CSS for styling
- Framer Motion for animations
- Recharts for data visualization
- Sonner for toast notifications
- Lucide React for icons

## Project Structure

```
FSD/
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── subscriptionController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Subscription.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── subscriptionRoutes.js
│   ├── services/
│   │   ├── aiService.js
│   │   └── cronService.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── server.js
│   └── package.json
└── client/
    ├── src/
    │   ├── components/
    │   │   ├── NotificationBell.jsx
    │   │   ├── SubscriptionCard.jsx
    │   │   ├── SubscriptionForm.jsx
    │   │   └── PrivateRoute.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── SocketContext.jsx
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── Login.jsx
    │   │   └── Register.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── package.json
    └── vite.config.js
```

## Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- Google Gemini API Key
- At least 500MB free disk space

### Automated Setup (PowerShell)

1. **Run the setup script:**
   ```powershell
   .\setup.ps1
   ```

2. **Configure environment:**
   - Copy `server/.env.template` to `server/.env`
   - Update MongoDB URI, JWT_SECRET, and GEMINI_API_KEY

3. **Start the application:**
   ```powershell
   .\start-dev.ps1
   ```

### Manual Setup

#### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the server directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/subscription-manager
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRE=7d
GEMINI_API_KEY=your-google-gemini-api-key-here
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

4. Start the server:
```bash
npm run dev
```

#### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

### Getting API Keys

- **Google Gemini API Key**: Visit [Google AI Studio](https://makersuite.google.com/app/apikey) and create an API key
- **JWT Secret**: Generate a secure random string (minimum 32 characters)
  ```powershell
  -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})
  ```

> **Note**: If you encounter disk space issues, see `QUICK_START.md` for troubleshooting steps.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Subscriptions
- `GET /api/subscriptions` - Get all subscriptions
- `GET /api/subscriptions/:id` - Get single subscription
- `POST /api/subscriptions` - Create subscription
- `PUT /api/subscriptions/:id` - Update subscription
- `DELETE /api/subscriptions/:id` - Delete subscription
- `POST /api/subscriptions/:id/mark-paid` - Mark subscription as paid

## Real-Time Features

### Socket.io Events

**Server to Client:**
- `subscription-due` - Emitted when a subscription payment is due
- `subscription-refresh` - Emitted to trigger UI refresh

**Client to Server:**
- `subscription-updated` - Emitted when a subscription is updated

### Cron Job

The cron service runs daily at 8:00 AM to check for upcoming bills. It:
1. Finds all active subscriptions with upcoming billing dates
2. Checks if reminders should be sent based on `reminderDays`
3. Sends Socket.io notifications to connected users
4. Marks subscriptions as notified

## Security Features

- Passwords are hashed using BcryptJS
- JWT tokens stored in HTTP-only cookies
- Protected routes with authentication middleware
- Input validation and sanitization
- CORS configuration for secure cross-origin requests
"# AI-Subscription_Management" 
