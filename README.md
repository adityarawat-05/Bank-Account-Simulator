# 🏦 Bank Account Simulator

A modern full-stack banking management system built using **Node.js, Express, HTML, CSS, and JavaScript**. The application provides separate Admin and Customer dashboards with account management, transactions, analytics, and a responsive fintech-inspired user interface.

---

## 🚀 Project Overview

Bank Account Simulator is designed to simulate real-world banking operations through an intuitive and responsive web application.

The system enables administrators to manage customer accounts while allowing customers to securely access their banking information, perform transactions, and monitor account activity.

The project follows a modern dashboard design inspired by fintech platforms and demonstrates full-stack development concepts including REST APIs, data persistence, responsive UI, and role-based workflows.

---

## ✨ Key Features

### 👨‍💼 Admin Module

- Secure Admin Login
- Create Customer Accounts
- View All Accounts
- Search Accounts
- Deposit Funds
- Withdraw Funds
- View Customer Details
- Monitor Transaction History
- Dashboard Analytics
- Account Management

### 👤 Customer Module

- Customer Login
- Account Overview
- Balance Inquiry
- Deposit Funds
- Withdraw Funds
- View Transaction History
- Profile Management
- Security Settings
- Activity Monitoring

### 📊 Dashboard & Analytics

- Modern Banking Dashboard
- Summary Statistics
- Account Overview Cards
- Transaction Analytics
- Activity Feed
- Interactive Charts (Chart.js)
- Responsive Data Visualization

### 🎨 User Experience

- Fully Responsive Design
- Light & Dark Theme Support
- Modern Sidebar Navigation
- Professional Banking UI
- Font Awesome Icons
- Mobile-Friendly Layout
- Smooth Animations & Transitions

---

## 🔐 Demo Credentials

### Admin Login

| Username | Password |
|-----------|-----------|
| admin | admin123 |

### Customer Login

Create a customer account through the Admin Dashboard and use the generated credentials to log in.

---

## 🛠 Technology Stack

### Frontend

- HTML5
- CSS3
- JavaScript (ES6)
- Font Awesome
- Chart.js

### Backend

- Node.js
- Express.js

### Data Storage

- JSON File Storage
- data/accounts.json

---

## 📁 Project Structure

```text
Bank Account Simulator/
├── backend/
│   ├── controllers/
│   │   └── accountController.js
│   ├── routes/
│   │   └── accountRoutes.js
│   └── server.js
│
├── data/
│   └── accounts.json
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   ├── common.js
│   │   ├── admin-dashboard.js
│   │   └── customer-dashboard.js
│   │
│   ├── pages/
│   │   ├── admin-login.html
│   │   ├── admin-dashboard.html
│   │   ├── customer-login.html
│   │   ├── customer-dashboard.html
│   │   └── forgot-password.html
│   │
│   └── index.html
│
├── package.json
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone <repository-url>
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Start the Application

```bash
npm start
```

### 4️⃣ Open in Browser

```text
http://localhost:3000
```

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|----------|----------|-------------|
| POST | /api/create-account | Create new account |
| POST | /api/deposit | Deposit funds |
| POST | /api/withdraw | Withdraw funds |
| GET | /api/balance/:accountNumber | Get account balance |
| GET | /api/account/:accountNumber | Get account details |
| GET | /api/transactions/:accountNumber | Get transaction history |
| GET | /api/dashboard-stats | Get dashboard statistics |

---

## 📸 Project Screenshots

Add screenshots of:

- Landing Page
- Admin Login
- Customer Login
- Admin Dashboard
- Customer Dashboard
- Transaction History
- Analytics Dashboard
- Light Mode
- Dark Mode

---

## 🎯 Learning Outcomes

This project demonstrates:

- Full-Stack Web Development
- REST API Development
- CRUD Operations
- JSON Data Persistence
- Responsive UI Design
- Dashboard Development
- Modern Frontend Practices
- Role-Based Banking Workflow Simulation

---

## 🔮 Future Enhancements

- JWT Authentication
- Session Management
- MongoDB Integration
- PDF Statement Generation
- Email Notifications
- Fund Transfer Between Accounts
- Advanced Analytics
- Audit Logs
- Multi-User Support
- Role-Based Authorization

---

## 👨‍💻 Developed For

### Internship Project Submission

**Bank Account Simulator – A Modern Banking Management System**

Built with ❤️ using Node.js, Express, HTML, CSS, and JavaScript.