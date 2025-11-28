# Chat Frontend Application

A modern React + TypeScript frontend application for the microservice chat server.

## Features

- ✅ User authentication (Login/Register)
- ✅ Real-time chat interface with auto-refresh
- ✅ Message history and conversation view
- ✅ Modern, responsive UI with gradient design
- ✅ Protected routes with authentication
- ✅ JWT token management
- ✅ Error handling and user feedback

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **React Router** for navigation
- **Axios** for API calls
- **Context API** for state management

## Setup

1. Install dependencies:
```bash
npm install
```

2. Make sure the backend services are running:
   - Gateway: `http://localhost:8080`
   - User Service: `http://localhost:8081`
   - Chat Service: `http://localhost:8082`
   - Notification Service: `http://localhost:8083`

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3201`

## API Integration

The frontend integrates with the backend gateway at `http://localhost:8080`:

### Authentication APIs
- `POST /api/auth/register` - Register a new user
  - Body: `{ name, email, password }`
- `POST /api/auth/login` - Login user
  - Body: `{ email, password }`
  - Returns: `{ token, status, message }`

### Message APIs
- `POST /api/messages/send` - Send a message (requires auth)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ receiverId, message }`
- `GET /api/messages/get/:receiverId` - Get conversation (requires auth)
  - Headers: `Authorization: Bearer <token>`
  - Returns: Array of messages

## Project Structure

```
frontend/
├── src/
│   ├── components/          # React components
│   │   ├── Login.tsx        # Login page
│   │   ├── Register.tsx     # Registration page
│   │   ├── Chat.tsx         # Main chat interface
│   │   ├── ProtectedRoute.tsx # Route protection
│   │   ├── Auth.css         # Auth page styles
│   │   └── Chat.css         # Chat page styles
│   ├── context/
│   │   └── AuthContext.tsx  # Authentication context
│   ├── services/
│   │   └── api.ts           # API service layer
│   ├── types/
│   │   └── index.ts         # TypeScript type definitions
│   ├── App.tsx              # Main app component
│   ├── App.css              # Global styles
│   └── main.tsx             # Entry point
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Start Chat**: Enter a receiver ID (another user's ID) to start a conversation
3. **Send Messages**: Type and send messages in real-time
4. **View History**: Messages are automatically loaded and refreshed every 3 seconds

## Build

To build for production:
```bash
npm run build
```

The built files will be in the `dist` directory.

## Development

- The app uses Vite's proxy to forward `/api` requests to the gateway
- JWT tokens are stored in localStorage
- Auto-refresh of messages every 3 seconds when viewing a conversation
- Automatic redirect to login on 401 errors

