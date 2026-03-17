# Clerk Auth & Notes App

A full-stack, authenticated Notes application utilizing [Clerk](https://clerk.com/) for user management and authentication, React for the frontend, and Node.js/Express with MongoDB for the backend.

## Project Structure

This repository is split into two main directories:

- **`frontend/`**: A React application built with Vite. It uses `@clerk/react` for user authentication, displaying sign-in/sign-up flows, and securely fetching data.
- **`server/`**: An Express server using `@clerk/express` for auth validation and `mongoose` for database operations. It includes fully authenticated CRUD operations and webhook integration for syncing Clerk user data.

## Features

- **Authentication**: Secure login, registration, and session management powered by Clerk.
- **Custom Auth Middleware**: The backend verifies incoming JWTs (Bearer tokens) using Clerk's SDK and attaches user data to API requests.
- **Notes CRUD**: Authenticated users can create, read, update, and delete their own private notes.
- **Webhook Syncing**: The server listens to Clerk Webhooks (e.g., `user.created`, `user.updated`, `user.deleted`) to maintain an up-to-date `User` collection in MongoDB.

## Prerequisites

- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas)
- A [Clerk](https://clerk.com/) account and Application

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd clerkAuth
```

### 2. Setup the Server (Backend)

1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Environmental Variables:
   Create a `.env` file in the `server` directory and add the following values:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/clerk-notes
   CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key
   WEBHOOK_SECRET=your_clerk_webhook_secret
   ```
   *(Note: You get the Webhook Secret from the Clerk Dashboard under the Webhooks section after creating an endpoint pointing to `http://<your-domain>/clerk/webhook`).*

4. Start the server (runs on `http://localhost:3000`):
   ```bash
   npm run dev
   ```

### 3. Setup Ngrok for Local Webhooks (Optional but Recommended)

To test Clerk Webhooks (like `user.created`) on your local machine, Clerk needs a public URL to send the POST requests to. Ngrok provides a temporary public URL that forwards to your localhost.

1. Install [Ngrok](https://ngrok.com/download).
2. Start an Ngrok tunnel pointing to your active backend server port (3000):
   ```bash
   ngrok http 3000
   ```
3. Copy the Forwarding URL from the Ngrok terminal (e.g., `https://<random-id>.ngrok-free.app`).
4. Go to your [Clerk Dashboard](https://dashboard.clerk.dev/) -> **Webhooks** -> **Add Endpoint**.
5. Paste your Ngrok URL followed by your webhook route (e.g., `https://<random>.ngrok-free.app/clerk/webhook`).
6. Select the events you want to listen to (e.g., `user.created`, `user.updated`, `user.deleted`) and click **Create**.
7. Copy the **Signing Secret** provided by Clerk for this new endpoint and update your `WEBHOOK_SECRET` in `server/.env`.
   
*(Note: Every time you restart Ngrok, your URL will change, and you will need to update the Endpoint URL in the Clerk Dashboard).*

### 4. Setup the Frontend (Client)

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Environmental Variables:
   Create a `.env` file in the `frontend` directory and add your Publishable Key:
   ```env
   VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   ```
4. Start the development server (runs by default on Vite's standard port or `3001`):
   ```bash
   npm run dev
   ```

## Usage

1. Open the frontend URL in your browser.
2. If signed out, you will be prompted to Sign In or Sign Up via Clerk.
3. Once authenticated, you can view your notes list, add new notes, and delete existing ones.
4. Your JWT token is securely passed to the backend on every request.

## Technologies Used

- **Frontend**: React, Vite, `@clerk/react`, TailwindCSS
- **Backend**: Node.js, Express, `@clerk/express`, Mongoose, Svix (for webhook signature verification)
- **Database**: MongoDB
