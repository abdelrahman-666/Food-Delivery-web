# Food-Delivery-web

React single-page app for a food ordering and delivery platform: restaurant catalog, cart and checkout, order tracking, and admin dashboards. Built with Vite and React Hooks, consuming a REST API with JWT authentication.

## Tech Stack

- **Frontend:** React.js
- **Build Tool:** Vite
- **Styling:** Bootstrap 5
- **Routing:** React Router
- **HTTP Client:** Axios
- **Notifications:** React Toastify
- **Authentication:** JWT
- **Backend:** ASP.NET Core Web API
- **Database:** PostgreSQL

## Prerequisites

Before running the project, make sure you have installed:

- Node.js 22 LTS
- npm
- Git

## Installation and Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/abdelrahman-666/Food-Delivery-web.git
   ```

2. Navigate to the project folder:

   ```bash
   cd Food-Delivery-web
   ```

3. Install the dependencies:

   ```bash
   npm install
   ```

4. Create your environment file by copying `.env.example` to `.env`.

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

5. Configure the backend API URL in `.env`:

   ```env
   VITE_API_URL=https://localhost:7000/api
   ```

   Update this URL if the backend runs on a different address or port.

## Running the Application

Start the Vite development server:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run lint` | Runs ESLint checks |
| `npm run preview` | Previews the production build |

## Project Structure

```text
src/
├── api/
├── assets/
├── components/
├── constants/
├── context/
├── pages/
├── routes/
├── utils/
├── App.jsx
├── App.css
├── index.css
├── theme.css
└── main.jsx
```

## Backend Repository

The frontend communicates with the backend through RESTful JSON HTTP requests.

[Food-Delivery-api](https://github.com/abdelrahman-666/Food-Delivery-api)

## Environment Configuration

The `.env` file contains local environment variables and should not be committed to Git. Use `.env.example` as a template when setting up the project.

