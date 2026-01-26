# 🎮 Habit Battle Arena

A gamified platform combining habit tracking with competitive coding challenges. Battle against others, level up your skills, and achieve your goals through daily challenges and coding problems.

## ✨ Features

### 🏆 Battle System

- **Create Battles**: Set up public or private coding/habit battles with custom dates
- **Registration Deadlines**: Control when users can join battles
- **Battle Status**: Automatic status updates (Upcoming → Active → Completed)
- **Problem Management**: Add DSA or Coding problems to battles
- **Locked Problems**: Problems unlock automatically when battle starts
- **Real-time Leaderboard**: Live participant rankings based on XP and streak
- **Daily Check-ins**: Earn XP through consistent participation
- **Battle Creator Controls**: Add/remove problems, delete battles
- **Power-ups**: Purchase and use power-ups during battles

### 💻 Coding Arenas

#### DSA Arena

- Data Structures & Algorithms challenges
- Daily challenges with 2x XP rewards
- Problem categories: Arrays, Linked Lists, Trees, Graphs, Dynamic Programming, etc.
- Difficulty levels: Easy, Medium, Hard
- Real-time code execution with test cases
- AI-powered feedback on solutions
- Progress tracking and solved problem history

#### Coding Arena

- Multi-language support: Python, JavaScript, Java, C++
- **Language-specific problem sets**: 30+ high-quality problems for JavaScript, Python, C++, and Java
- **Improved Leaderboard Stability**: Graceful handling of empty states and small participant counts
- Topic-based filtering
- In-browser Monaco code editor
- Syntax highlighting for all languages
- Test case validation
- XP rewards for first-time solutions

### 👤 User System

- **Authentication**:
  - Email/password registration
  - **Google OAuth** - One-click sign-in with Google
  - Password reset via email
  - JWT-based secure sessions
- **User Profiles**:
  - Track XP, level, wins, losses, streak
  - Achievement badges
  - Battle history
  - Problem-solving statistics
- **Dashboard**:
  - View active battles
  - Upcoming challenges
  - Personal statistics
  - Quick battle creation

### 🤝 Social Features

- **Friends System**:
  - Send and accept friend requests
  - View friends' profiles and stats
  - Friend activity feed
- **Leaderboards**:
  - Global rankings
  - Weekly/Monthly/All-time filters
  - DSA-specific leaderboards
  - Battle-specific rankings

### 💎 Power-ups & Rewards

- **Power-ups Shop**: Purchase boosts with earned XP
- **XP System**: Earn points through:
  - Solving problems
  - Daily check-ins
  - Winning battles
  - Maintaining streaks
- **Badges**: Unlock achievements for milestones
- **Streak Tracking**: Maintain daily activity streaks

### 🎨 UI/UX

- **Modern Dark Theme**: Gaming aesthetic with neon accents
- **Fully Responsive**: Works seamlessly on desktop, tablet, and mobile
- **Smooth Animations**: Framer Motion powered transitions
- **Gaming Components**: Custom cards, badges, and visual effects
- **Professional Design**: Clean, intuitive interface
- **Real-time Updates**: Live data synchronization

## 🛠️ Tech Stack

### Frontend

- **React 18** - Modern UI library
- **TypeScript** - Type safety and better DX
- **Vite** - Lightning-fast build tool
- **TanStack Query (React Query)** - Data fetching, caching & synchronization
- **Zustand** - Lightweight state management
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - High-quality component library
- **Framer Motion** - Smooth animations
- **Monaco Editor** - VS Code-powered code editor
- **Axios** - HTTP client
- **@react-oauth/google** - Google OAuth integration

### Backend

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Secure authentication
- **Bcrypt** - Password hashing
- **Joi** - Request validation
- **Google OAuth Library** - OAuth 2.0 authentication
- **Nodemailer** - Email service for password resets
- **Node-cron** - Scheduled tasks (daily HP reduction, streak updates)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- MongoDB (local installation or MongoDB Atlas account)
- Google OAuth credentials (for Google sign-in)

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/krishnagavane26/habit-arena-clash.git
cd Habit-Battle-Arena
```

2. **Install Frontend Dependencies**

```bash
cd habit-arena-clash
npm install
```

3. **Install Backend Dependencies**

```bash
cd backend
npm install
```

4. **Environment Setup**

Create `.env` file in `backend/` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
TOKEN_EXPIRE=24h
NODE_ENV=development
GOOGLE_CLIENT_ID=your_google_client_id

# Email Configuration (for password reset)
EMAIL_USERNAME=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@habitbattlearena.com

# For Production:
# NODE_ENV=production
# CLIENT_URL=https://your-production-frontend-url.com
# SERVER_URL=https://your-production-backend-url.com
```

**Google OAuth Setup:**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs: `http://localhost:5173`
6. Copy Client ID to `.env` and `src/main.tsx`

7. **Seed Database**

```bash
cd backend
node seed_powerups.js
node seed_coding_problems.js
node src/scripts/seedProblems.js  # For DSA problems
```

6. **Run the Application**

Backend (from `backend/` directory):

```bash
npm run dev
```

Frontend (from `habit-arena-clash/` directory):

```bash
npm run dev
```

7. **Access the Application**

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## 📁 Project Structure

```
Habit-Battle-Arena/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Request handlers
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── services/        # Business logic (email, etc.)
│   │   ├── utils/           # Helper functions
│   │   ├── validations/     # Joi validation schemas
│   │   └── server.js        # Express app entry point
│   ├── seed_powerups.js     # Database seeding script
│   └── package.json
│
└── habit-arena-clash/
    ├── src/
    │   ├── components/      # React components
    │   │   ├── arena/       # Arena-specific components
    │   │   ├── battle/      # Battle components
    │   │   ├── coding/      # Coding arena components
    │   │   ├── dsa/         # DSA components
    │   │   ├── effects/     # Visual effects
    │   │   ├── game/        # Game mechanics
    │   │   ├── ide/         # Code editor components
    │   │   ├── layout/      # Layout components
    │   │   ├── profile/     # Profile components
    │   │   ├── social/      # Social features
    │   │   └── ui/          # UI primitives
    │   ├── pages/           # Page components
    │   ├── stores/          # Zustand state stores
    │   ├── lib/             # Utilities & API client
    │   ├── hooks/           # Custom React hooks
    │   ├── data/            # Type definitions
    │   └── main.tsx         # Entry point
    ├── public/              # Static assets
    └── package.json
```

## 🔧 API Endpoints

### Authentication

- `POST /auth/register` - Register new user
- `POST /auth/login` - Login with email/password
- `POST /auth/google` - Google OAuth login/register
- `POST /auth/logout` - Logout user
- `GET /auth/me` - Get current user
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password/:token` - Reset password

### Battles

- `POST /battles` - Create new battle
- `GET /battles/all` - Get all battles
- `GET /battles/:id` - Get battle details
- `POST /battles/:id/join` - Join battle
- `POST /battles/:id/checkin` - Daily check-in
- `GET /battles/:id/leaderboard` - Get battle leaderboard
- `GET /battles/:id/participants` - Get participants
- `GET /battles/:id/results` - Get battle results
- `GET /battles/:id/problems` - Get battle problems
- `POST /battles/:id/problems` - Add problem to battle
- `DELETE /battles/:id/problems/:problemId` - Remove problem
- `DELETE /battles/:id/delete` - Delete battle

### DSA Problems

- `GET /dsa/problems` - Get all DSA problems
- `GET /dsa/problems/:id` - Get specific problem
- `POST /dsa/problems/:id/submit` - Submit solution
- `GET /dsa/daily-challenge` - Get daily challenge
- `GET /dsa/leaderboard` - Get DSA leaderboard

### Coding Problems

- `GET /coding/problems` - Get coding problems (supports language filter)
- `GET /coding/problems/:id` - Get specific problem
- `POST /coding/problems/:id/submit` - Submit solution

### Power-ups

- `GET /powerups` - Get all power-ups
- `GET /powerups/my` - Get user's power-ups
- `POST /powerups/:id/purchase` - Purchase power-up
- `POST /powerups/use` - Use power-up

### Leaderboard

- `GET /leaderboard` - Get leaderboard (supports timeframe filter)
- `GET /leaderboard/global` - Global leaderboard
- `GET /leaderboard/dsa` - DSA leaderboard
- `GET /leaderboard/habits` - Habit leaderboard

### Friends

- `GET /friends` - Get user's friends
- `GET /friends/pending` - Get pending friend requests
- `POST /friends/request` - Send friend request
- `PUT /friends/:id/accept` - Accept friend request

### Stats

- `GET /stats/platform` - Get platform statistics

### Users

- `GET /users/profile/:id` - Get user profile
- `PUT /users/update` - Update user profile

### Badges

- `GET /badges` - Get all badges
- `GET /badges/user/:userId` - Get user's badges

### Notifications

- `GET /notifications` - Get user notifications
- `GET /notifications/unread-count` - Get unread count

## 🎯 Key Features Explained

### Battle System Flow

1. **Create Battle**: Set name, description, dates, registration deadline, max participants
2. **Add Problems**: Select DSA/Coding problems from the arena
3. **Join Battle**: Users can join before registration deadline
4. **Battle Starts**: Problems unlock automatically at start time
5. **Daily Check-ins**: Participants earn XP daily (20 XP per check-in)
6. **Solve Problems**: Earn XP by solving battle problems
7. **Leaderboard**: Rankings update in real-time based on XP and streak
8. **Battle Ends**: Status changes to completed, final results displayed

### Problem Locking System

- Problems are **locked** when battle status is "upcoming"
- Automatically **unlock** when battle becomes "active"
- Visual lock indicators on problem cards
- Solve button disabled until battle starts
- Registration deadline prevents late joins

### Authentication Flow

- **Email/Password**: Traditional registration with bcrypt hashing
- **Google OAuth**: One-click sign-in using Google account
  - Automatically creates account if new user
  - Links to existing account if email matches
- **JWT Sessions**: Secure token-based authentication
- **Password Reset**: Email-based password recovery
- **Protected Routes**: Frontend and backend route protection

### XP & Leveling System

- Earn XP through:
  - Solving DSA problems (50-200 XP based on difficulty)
  - Solving coding problems (50-150 XP)
  - Daily check-ins (20 XP)
  - Winning battles (bonus XP)
  - Daily challenges (2x XP)
- Level up every 1000 XP
- Unlock power-ups at higher levels

## 🎨 Design System

- **Primary Color**: Purple (#8B5CF6)
- **Accent Color**: Cyan (#06B6D4)
- **Success**: Green (#10B981)
- **Warning**: Yellow (#F59E0B)
- **Error**: Red (#EF4444)
- **Font Family**:
  - Body: Inter
  - Display: Orbitron
- **Theme**: Dark mode with neon gaming aesthetic
- **Components**: Custom gaming-themed cards, badges, buttons with glow effects

## 🔒 Security Features

- Password hashing with bcrypt (10 rounds)
- JWT token authentication
- Protected API routes with auth middleware
- Input validation with Joi
- Cross-Origin-Opener-Policy (COOP) optimized for OAuth
- Render-ready: `trust proxy` enabled for correct rate limiting
- SPA Routing: Backend support for direct navigation to frontend routes
- Secure password reset flow

## 📊 Database Schema

### User Model

- Personal info (name, username, email, avatar)
- Authentication (password hash, Google ID)
- Stats (XP, level, wins, losses, streak)
- Relationships (friends, badges, solved problems)

### Battle Model

- Battle info (name, description, dates)
- Participants with stats
- Problems list
- Status tracking
- Creator permissions

### Problem Models (DSA & Coding)

- Problem details
- Test cases
- Difficulty level
- XP rewards
- Category/topic

## 🚀 Deployment

### Frontend (Vercel/Netlify)

1. Build the project: `npm run build`
2. Deploy the `dist` folder
3. Set environment variables for API URL

### Backend (Heroku/Railway/Render)

1. Set all environment variables
2. Deploy from GitHub repository
3. Ensure MongoDB Atlas is configured
4. Set up Google OAuth redirect URIs for production domain

## 📝 License

This project is created by Krishna Gavane.

## 🤝 Contributing

This is a personal project. Feel free to fork and customize for your own use.

## 📧 Contact

**Krishna Gavane**

- GitHub: [@krishnagavane26](https://github.com/krishnagavane26)
- Email: krishnagavane26@gmail.com

---

**Built with ❤️ by Krishna Gavane**

## 🙏 Acknowledgments

- shadcn/ui for the beautiful component library
- Vercel for hosting and deployment
- MongoDB Atlas for database hosting
- Google for OAuth services
