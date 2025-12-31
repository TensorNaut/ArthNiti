# ArthNiti (अर्थनीति)

<div align="center">

![ArthNiti Logo](https://img.shields.io/badge/ArthNiti-Finance%20Manager-0ea5e9?style=for-the-badge&logo=chart-bar&logoColor=white)

**A modern personal finance management application built with the MERN stack**

[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=flat&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

</div>

---

## ✨ Features

### 📊 Dashboard
- **Real-time financial overview** with total balance, income, and expenses
- **Income vs Expense chart** - Visual 7-day trend analysis
- **Expense breakdown** by category with color-coded bars

### 💳 Account Management
- Multiple account types: Bank, Cash, Credit Card
- Track balances across all accounts
- Add, edit, and delete accounts

### 💸 Transaction Tracking
- Record income and expense transactions
- 23 pre-configured categories (8 income, 15 expense)
- Filter and search transactions
- **Import/Export CSV** support for data portability

### 📈 Budgets
- Set monthly budgets by category
- Track spending against budget limits
- Visual progress indicators

### 🌙 Dark Mode
- Beautiful dark theme with one-click toggle
- Remembers your preference across sessions
- Respects system theme preference

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ArthNiti.git
   cd ArthNiti
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Create .env file
   echo "MONGO_URI=mongodb://localhost:27017/arthniti
   JWT_SECRET=your_jwt_secret_key
   PORT=5000" > .env
   
   # Start the server
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend/arthniti-ui
   npm install
   npm run dev
   ```

4. **Open the app**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

---

## 📁 Project Structure

```
ArthNiti/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/      # Auth middleware
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API routes
│   │   └── server.js        # Entry point
│   └── package.json
│
├── frontend/
│   └── arthniti-ui/
│       ├── src/
│       │   ├── components/  # Reusable UI components
│       │   ├── context/     # React contexts (Auth, Theme)
│       │   ├── pages/       # Page components
│       │   ├── services/    # API service functions
│       │   └── App.jsx      # Main app component
│       └── package.json
│
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/accounts` | Get all accounts |
| POST | `/api/accounts` | Create account |
| GET | `/api/transactions` | Get all transactions |
| POST | `/api/transactions` | Create transaction |
| GET | `/api/transactions/export` | Export as CSV |
| POST | `/api/transactions/import` | Import from CSV |
| GET | `/api/categories` | Get categories |
| GET | `/api/dashboard/summary` | Dashboard summary |
| GET | `/api/dashboard/income-vs-expense` | Chart data |
| GET | `/api/budgets` | Get budgets |

---

## 🎨 Tech Stack

**Frontend:**
- React 18 with Vite
- TailwindCSS for styling
- Recharts for data visualization
- Lucide React for icons
- React Router for navigation

**Backend:**
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

---

## 📝 CSV Import Format

```csv
Date,Description,Category,Account,Type,Amount
2025-12-25,Salary,Salary,Bank Account,income,50000
2025-12-25,Groceries,Groceries,Cash,expense,1500
```

---

## 🤝 Contributers
1. Vedant Sachin Deshmukh (https://github.com/vedant4687)
2. Aditya Dama (https://github.com/adidama12)
3. Devendra Patil (

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <p>Made with ❤️ by <strong>Tushar</strong></p>
  <p>अर्थनीति - Master Your Finances</p>
</div>
