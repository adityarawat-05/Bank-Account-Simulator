# Bank Account Simulator

## Project Overview

Bank Account Simulator is a polished full-stack banking dashboard built with Node.js, Express, HTML, CSS, and JavaScript. It delivers a modern fintech experience for admins and customers, backed by lightweight JSON storage.

## Highlights

- Role-based admin and customer dashboards
- Account creation, deposit, withdrawal, and balance management
- Transaction history with filtering and export support
- Responsive design for desktop and mobile
- Persistent light/dark theme toggle
- Clean dashboard UI with analytics and activity feeds

## Features

- Create and manage customer accounts
- Auto-generated account numbers
- Deposit and withdraw funds with validation
- Balance inquiry and account overview
- Transaction history with searchable details
- Sidebar navigation with consistent icon usage
- Dashboard summaries and chart visuals
- JSON-backed persistence using data/accounts.json

## Project Structure

```text
Bank Account Simulator/
├── backend/
│   ├── controllers/
│   │   └── accountController.js
│   ├── routes/
│   │   └── accountRoutes.js
│   └── server.js
├── data/
│   └── accounts.json
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── common.js
│   │   ├── admin-dashboard.js
│   │   └── customer-dashboard.js
│   ├── pages/
│   │   ├── admin-dashboard.html
│   │   ├── admin-login.html
│   │   ├── customer-dashboard.html
│   │   ├── customer-login.html
│   │   └── forgot-password.html
│   └── index.html
├── package.json
└── README.md
```

## Getting Started

1. Open a terminal in the project root.
2. Install dependencies:

```bash
npm install
```

3. Start the application:

```bash
npm start
```

4. Open your browser:

http://localhost:3000

## Tech Stack

- Node.js
- Express
- Vanilla JavaScript
- HTML and CSS
- Font Awesome icons
- Chart.js for dashboard analytics

## API Endpoints

- POST /api/create-account
- POST /api/deposit
- POST /api/withdraw
- GET /api/balance/:accountNumber
- GET /api/account/:accountNumber
- GET /api/transactions/:accountNumber
- GET /api/dashboard-stats

## Notes

- The landing page uses header login links only.
- Data is stored in data/accounts.json for easy testing and prototyping.
- The design emphasizes a clean dashboard layout and intuitive navigation.

## Future Improvements

- Add authentication and session handling
- Support export/download for transaction history
- Include advanced analytics and filters
- Replace JSON storage with a database such as MongoDB or PostgreSQL

---

Built for a clean dashboard experience with modern banking workflows.
