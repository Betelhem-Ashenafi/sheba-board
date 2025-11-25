# ShebaBoard Frontend

This is the frontend for the ShebaBoard project management platform, built with React, Vite, and Tailwind CSS.

## Setup

1.  **Install Dependencies**:
    ```bash
    cd frontend
    npm install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    The app will be available at `http://localhost:3000`.

## Configuration

- **API Proxy**: The `vite.config.js` is configured to proxy requests starting with `/api` to the backend running at `http://localhost:8080`.
- **Tailwind CSS**: Styling is handled via Tailwind. Configuration is in `tailwind.config.js`.

## Project Structure

- `src/api`: Axios instance and API calls.
- `src/components`: Reusable UI components.
- `src/pages`: Application pages (Login, Dashboard).
- `src/context`: React Context for state management (Auth).

## Features Implemented

- **Login**: Authenticates with the backend and stores JWT.
- **Dashboard**: Displays project and task statistics fetched from the backend.
