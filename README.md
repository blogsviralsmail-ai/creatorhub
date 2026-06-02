# CreatorHub - Influencer Marketing Platform

**KKHS MEDIA Private Limited**

> Connect brands with content creators for paid and barter collaborations

A complete influencer marketing platform connecting brands with content creators for paid and barter collaborations.

## Tech Stack

- **Backend**: NestJS (Node.js/TypeScript)
- **Database**: MongoDB (Mongoose ODM)
- **Real-time**: Socket.IO (WebSockets)
- **Payments**: Razorpay (Escrow system)
- **Authentication**: OTP-based + JWT tokens
- **Documentation**: Swagger/OpenAPI auto-generated
- **Mobile**: Flutter (coming soon)

## Features

- OTP-based authentication (no passwords)
- Influencer & Brand profiles with discovery
- Campaign management (paid + barter)
- Application system with content submission workflow
- Real-time chat (Socket.IO)
- Escrow payment system via Razorpay
- Wallet system with bank withdrawal
- Push notifications
- Instagram OAuth integration

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm

### Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your credentials
npm install
npm run start:dev
```

### API Documentation
Once running, visit: http://localhost:3000/swagger

## Project Structure

```
backend/
├── src/
│   ├── auth/          # OTP login, JWT, guards
│   ├── users/         # User, Influencer, Brand profiles
│   ├── campaigns/     # Campaign CRUD, applications, content
│   ├── chat/          # Real-time messaging (Socket.IO)
│   ├── payments/      # Razorpay, escrow, wallet
│   ├── notifications/ # Push notifications
│   └── config/        # App configuration
├── .env.example
└── package.json
```

## API Endpoints Overview

| Module | Endpoints | Description |
|--------|-----------|-------------|
| Auth | 3 | Send OTP, Verify OTP, Refresh Token |
| Users | 7 | Profile CRUD, Discovery |
| Campaigns | 10 | CRUD, Feed, Apply, Content Submit |
| Chat | 4 | Conversations, Messages |
| Payments | 4 | Orders, Verify, Wallet |
| Notifications | 3 | List, Mark Read |

## License
Proprietary - KKHS MEDIA Private Limited
