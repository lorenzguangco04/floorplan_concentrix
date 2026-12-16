# Vue + Node MVC starter

A small CRUD application built with Vue 3, Vite, Express, and MongoDB Atlas via Mongoose. The backend follows MVC: Mongoose models, Express controllers, and API routes are separated under `server/src`.

## Requirements

- Node.js 20 or newer
- A MongoDB Atlas cluster and database user

## Setup

1. In MongoDB Atlas, create a database user and allow your development IP address in Network Access.
2. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` to your Atlas connection string. Replace the placeholders and URL-encode special characters in the username or password.
3. From the project root, install dependencies and start both apps:

   ```sh
   npm install
   npm run dev
   ```

4. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The API runs at `http://localhost:3000`.

## Scripts

- `npm run dev` — start the API and Vue development server together
- `npm run build` — build the Vue client
- `npm start` — start the API server (requires `server/.env`)

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/items` | List items |
| `GET` | `/api/items/:id` | Get one item |
| `POST` | `/api/items` | Create an item (`name`, optional `description`) |
| `PUT` | `/api/items/:id` | Update an item |
| `DELETE` | `/api/items/:id` | Delete an item |
