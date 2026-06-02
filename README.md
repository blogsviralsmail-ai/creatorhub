# CreatorHub - Influencer Marketing Platform

**KKHS MEDIA Private Limited**

> Connect brands with content creators for paid and barter collaborations

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | NestJS (Node.js/TypeScript) |
| **Database** | MongoDB (Mongoose ODM) |
| **Real-time** | Socket.IO (WebSockets) |
| **Payments** | Razorpay (Escrow system) |
| **Auth** | OTP-based + JWT tokens |
| **API Docs** | Swagger/OpenAPI (auto-generated) |
| **Mobile** | Flutter (Dart) - Android + iOS |
| **State Mgmt** | Provider |
| **Package ID** | `com.kkhsmedia.creatorhub` |

---

## Features

- OTP-based phone login (no passwords needed)
- Influencer & Brand profiles with smart discovery
- Campaign management (paid + barter collaborations)
- Application system with content submission workflow
- Real-time chat (Socket.IO WebSockets)
- Escrow payment system via Razorpay
- Wallet system with bank withdrawal
- Push notifications
- Instagram OAuth integration (ready)

---

## Quick Start Guide

### Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 18+ | https://nodejs.org |
| MongoDB | 7.0+ | https://www.mongodb.com/try/download |
| Flutter | 3.x | https://flutter.dev/docs/get-started/install |
| npm | 9+ | Comes with Node.js |

### Option 1: Docker (Easiest - Recommended)

```bash
# Clone the repo
git clone https://github.com/blogsviralsmail-ai/creatorhub.git
cd creatorhub

# Start everything (MongoDB + Backend)
docker-compose up -d

# Backend will be at: http://localhost:3000
# API Docs at: http://localhost:3000/swagger
```

### Option 2: Manual Setup

#### Step 1: Start MongoDB

```bash
# If MongoDB is installed locally:
mongod

# Or use Docker for just MongoDB:
docker run -d -p 27017:27017 --name creatorhub-mongo mongo:7.0
```

#### Step 2: Start Backend

```bash
cd backend

# Copy environment file
cp .env.example .env

# Edit .env (see Environment Variables section below)

# Install dependencies
npm install

# Start development server
npm run start:dev
```

Server will start at: **http://localhost:3000**
Swagger API docs at: **http://localhost:3000/swagger**

#### Step 3: Run Flutter App

```bash
cd mobile

# Install Flutter dependencies
flutter pub get

# Run on connected device/emulator
flutter run

# Or build APK
flutter build apk
```

---

## Environment Variables (.env)

```bash
# App
APP_NAME=CreatorHub
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/creatorhub

# JWT (change in production!)
JWT_SECRET=your-super-secret-key-change-this
JWT_EXPIRATION=7d

# OTP Provider
# Use 'console' for development (OTP prints in terminal)
# Use 'twilio' or 'msg91' for production
OTP_PROVIDER=console
OTP_API_KEY=your-otp-api-key
OTP_SENDER_ID=CRTHUB

# Razorpay (for payments)
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_KEY_SECRET=your-razorpay-secret

# Instagram OAuth
INSTAGRAM_CLIENT_ID=your-instagram-client-id
INSTAGRAM_CLIENT_SECRET=your-instagram-client-secret
INSTAGRAM_REDIRECT_URI=http://localhost:3000/auth/instagram/callback

# Firebase (push notifications)
FIREBASE_PROJECT_ID=your-firebase-project-id
```

**Development mode:** Set `OTP_PROVIDER=console` — OTP codes will print in terminal instead of sending SMS.

---

## How to Use (Step by Step)

### 1. Login Flow
1. Open the app → Select role: **Influencer** or **Brand**
2. Enter phone number with country code (+91...)
3. Click "Send OTP"
4. In development: Check terminal for OTP code
5. Enter OTP → You're logged in!

### 2. As a Brand
1. Complete your brand profile (company name, industry, etc.)
2. Go to Campaigns → Create New Campaign
3. Set campaign type (Paid/Barter), budget, requirements
4. Publish campaign → Influencers can discover and apply
5. Review applications → Accept/Reject influencers
6. Chat with selected influencers
7. Influencer submits content → Review and approve
8. Payment released from escrow automatically

### 3. As an Influencer
1. Complete your profile (bio, social accounts, categories, pricing)
2. Browse campaigns on Home/Discovery screen
3. Apply to interesting campaigns
4. If accepted → Chat with brand for details
5. Submit content links when ready
6. Get paid via escrow when content approved
7. Manage wallet → Withdraw to bank account

### 4. Chat System
- Real-time messaging between brands and influencers
- Automatic conversation creation when application accepted
- Message history preserved

### 5. Payments
- Razorpay integration for secure payments
- Escrow system: Money held until work completed
- Wallet system: View balance, request withdrawals

---

## API Endpoints (33 Total)

### Auth (3 endpoints)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/send-otp` | Send OTP to phone |
| POST | `/api/v1/auth/verify-otp` | Verify OTP & get tokens |
| POST | `/api/v1/auth/refresh` | Refresh access token |

### Users (7 endpoints)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/users/me` | Get current user profile |
| PATCH | `/api/v1/users/me` | Update current user |
| GET | `/api/v1/users/influencer-profile` | Get influencer profile |
| PUT | `/api/v1/users/influencer-profile` | Update influencer profile |
| GET | `/api/v1/users/brand-profile` | Get brand profile |
| PUT | `/api/v1/users/brand-profile` | Update brand profile |
| GET | `/api/v1/users/discover/influencers` | Discover influencers (with filters) |

### Campaigns (10 endpoints)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/campaigns` | Create campaign (Brand) |
| GET | `/api/v1/campaigns` | Get my campaigns |
| GET | `/api/v1/campaigns/feed` | Campaign feed (Influencer) |
| GET | `/api/v1/campaigns/:id` | Get campaign details |
| PATCH | `/api/v1/campaigns/:id` | Update campaign |
| POST | `/api/v1/campaigns/:id/publish` | Publish campaign |
| POST | `/api/v1/campaigns/:id/apply` | Apply to campaign (Influencer) |
| PATCH | `/api/v1/campaigns/:id/applications/:appId` | Update application status |
| GET | `/api/v1/campaigns/:id/applications` | Get campaign applications |
| POST | `/api/v1/campaigns/:id/applications/:appId/content` | Submit content |

### Chat (4 endpoints)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/chat/conversations` | List conversations |
| POST | `/api/v1/chat/conversations` | Create conversation |
| GET | `/api/v1/chat/conversations/:id/messages` | Get messages |
| POST | `/api/v1/chat/conversations/:id/messages` | Send message |

### Payments (4 endpoints)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/payments/create-order` | Create Razorpay order |
| POST | `/api/v1/payments/verify` | Verify payment |
| GET | `/api/v1/payments/wallet` | Get wallet balance |
| POST | `/api/v1/payments/wallet/withdraw` | Request withdrawal |

### Notifications (3 endpoints)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/notifications` | Get notifications |
| PATCH | `/api/v1/notifications/:id/read` | Mark as read |
| PATCH | `/api/v1/notifications/read-all` | Mark all as read |

### WebSocket Events (Chat)
| Event | Direction | Description |
|-------|-----------|-------------|
| `joinConversation` | Client → Server | Join a chat room |
| `leaveConversation` | Client → Server | Leave a chat room |
| `sendMessage` | Client → Server | Send message |
| `newMessage` | Server → Client | Receive message |
| `userOnline` | Server → Client | User came online |
| `userOffline` | Server → Client | User went offline |

---

## Project Structure

```
creatorhub/
├── backend/                    # NestJS Backend
│   ├── src/
│   │   ├── auth/              # OTP login, JWT, guards
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── dto/
│   │   │   ├── guards/
│   │   │   ├── schemas/
│   │   │   └── strategies/
│   │   ├── users/             # User, Influencer, Brand profiles
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   └── schemas/
│   │   ├── campaigns/         # Campaign CRUD, applications
│   │   │   ├── campaigns.controller.ts
│   │   │   ├── campaigns.service.ts
│   │   │   └── schemas/
│   │   ├── chat/              # Real-time messaging
│   │   │   ├── chat.controller.ts
│   │   │   ├── chat.gateway.ts (Socket.IO)
│   │   │   └── chat.service.ts
│   │   ├── payments/          # Razorpay, escrow, wallet
│   │   │   ├── payments.controller.ts
│   │   │   ├── payments.service.ts
│   │   │   └── schemas/
│   │   ├── notifications/     # Push notifications
│   │   │   ├── notifications.controller.ts
│   │   │   └── notifications.service.ts
│   │   ├── config/            # App configuration
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
│
├── mobile/                    # Flutter Mobile App
│   ├── lib/
│   │   ├── core/
│   │   │   ├── api/           # API client (Dio + interceptors)
│   │   │   ├── constants/     # App constants
│   │   │   └── theme/         # Material 3 theme
│   │   ├── features/
│   │   │   ├── auth/          # Login, OTP screens + provider
│   │   │   ├── home/          # Home/Discovery screen
│   │   │   ├── campaigns/     # Campaign list + detail
│   │   │   ├── chat/          # Chat conversations + messages
│   │   │   └── profile/       # User profile screen
│   │   ├── models/            # Data models
│   │   ├── routes/            # App routing
│   │   └── main.dart          # Entry point
│   ├── pubspec.yaml
│   └── android/ios/           # Platform-specific
│
├── docker-compose.yml         # MongoDB + Backend
└── README.md
```

---

## Build for Production

### Backend
```bash
cd backend
npm run build
# Output in dist/ folder
# Run: node dist/main.js
```

### Flutter APK (Android)
```bash
cd mobile
flutter build apk --release
# APK at: build/app/outputs/flutter-apk/app-release.apk
```

### Flutter App Bundle (Play Store)
```bash
cd mobile
flutter build appbundle --release
# AAB at: build/app/outputs/bundle/release/app-release.aab
```

---

## Play Store Deployment Checklist

- [ ] Sign APK with upload keystore
- [ ] Create Google Play Console listing
- [ ] Add app screenshots (phone + tablet)
- [ ] Write store description
- [ ] Set content rating
- [ ] Set pricing (Free)
- [ ] Upload AAB to Play Console
- [ ] Submit for review (1-3 days)

---

## License

Proprietary - KKHS MEDIA Private Limited
