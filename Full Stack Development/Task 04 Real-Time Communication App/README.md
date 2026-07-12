# Task 04: Real-Time Communication App

A full-stack real-time communication application that combines a Node.js/Express backend, SQLite persistence, JWT authentication, and a React + Vite frontend with live chat, rooms, direct messaging, and presence indicators.

## Overview
This repository includes a complete real-time chat application with:
- Node.js + Express backend
- SQLite database with users, rooms, messages, direct messages, and room membership
- JWT authentication
- Socket.io realtime messaging, typing indicators, online presence, rooms and DMs
- React + Vite frontend with login/register, room list, contacts list, chat window, and dark UI

## Backend
### Start backend
1. Open a terminal in `backend`
2. Run `npm install` if packages are missing
3. Start server with:
   ```bash
   npm start
   ```
4. Backend runs on `http://localhost:5004`

### API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/rooms`
- `POST /api/rooms`
- `POST /api/rooms/:roomId/join`
- `GET /api/messages/rooms/:roomId`
- `GET /api/messages/direct/:userId`
- `GET /api/users`

## Frontend
### Start frontend
1. Open a terminal in `frontend`
2. Run `npm install`
3. Start dev server with:
   ```bash
   npm run dev
   ```
4. Navigate to `http://localhost:5174`

## Features implemented
- Login and registration flows with validation
- Room creation and room listing
- Realtime room messages and direct messages
- Online/offline presence badges
- Typing indicators for room chats and DMs
- Realtime message sync via Socket.io
- User list with online status
- Read receipt indicator on direct messages

## Notes
- The backend proxies `/api` and `/socket.io` through Vite during development
- The database file is created at `backend/chatapp.db`
- Default rooms are seeded automatically
