const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const path = require("path");

// Load env vars
dotenv.config({ path: path.join(__dirname, ".env") });

// Models
const User = require("./models/User");
const Account = require("./models/Account");
const Category = require("./models/Category");
const Transaction = require("./models/Transaction");
const Budget = require("./models/Budget");

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/arthniti");
        console.log("MongoDB Connected for Seeding");

        // 1. Create Demo User
        const existingUser = await User.findOne({ email: "demo@arthniti.com" });
        let user;

        if (existingUser) {
            user = existingUser;
            console.log("Demo user already exists");
        } else {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash("password123", salt);
            user = await User.create({
                name: "Demo User",
                email: "demo@arthniti.com",
                password: hashedPassword
            });
            console.log("Demo User Created");
        }

        const userId = user._id;

        // 2. Create Accounts
        await Account.deleteMany({ userId: userId });
        const accounts = await Account.insertMany([
            { userId: userId, name: "HDFC Savings", type: "bank", balance: 45000, accountNumber: "1234567890" },
            { userId: userId, name: "Wallet", type: "cash", balance: 2500 },
            { userId: userId, name: "SBI Credit Card", type: "card", balance: -15000, accountNumber: "4321" }
        ]);
        console.log("Accounts Seeded");

        // 3. Create Categories
        await Category.deleteMany({ userId: userId });
        const categories = await Category.insertMany([
            { userId: userId, name: "Food & Dining", type: "expense" },
            { userId: userId, name: "Transportation", type: "expense" },
            { userId: userId, name: "Salary", type: "income" },
            { userId: userId, name: "Entertainment", type: "expense" },
            { userId: userId, name: "Shopping", type: "expense" }
        ]);
        console.log("Categories Seeded");

        // 4. Create Transactions
        // Needs: accountId, categoryId, note, amount, type, date
        await Transaction.deleteMany({ userId: userId });
        await Transaction.insertMany([
            { userId: userId, date: new Date(), amount: 50000, type: "income", categoryId: categories.find(c => c.name === "Salary")._id, accountId: accounts[0]._id, note: "Monthly Salary" },
            { userId: userId, date: new Date(Date.now() - 86400000), amount: 1200, type: "expense", categoryId: categories.find(c => c.name === "Food & Dining")._id, accountId: accounts[2]._id, note: "Dinner at Restaurant" },
            { userId: userId, date: new Date(Date.now() - 172800000), amount: 500, type: "expense", categoryId: categories.find(c => c.name === "Transportation")._id, accountId: accounts[1]._id, note: "Uber Ride" },
            { userId: userId, date: new Date(Date.now() - 259200000), amount: 2500, type: "expense", categoryId: categories.find(c => c.name === "Shopping")._id, accountId: accounts[0]._id, note: "New Clothes" }
        ]);
        console.log("Transactions Seeded");

        // 5. Create Budgets
        // Needs: categoryId, month, limit
        await Budget.deleteMany({ userId: userId });
        await Budget.insertMany([
            { userId: userId, categoryId: categories.find(c => c.name === "Food & Dining")._id, amount: 15000, limit: 15000, month: "2023-12" }, // Added amount/limit just in case, used limit in model
            { userId: userId, categoryId: categories.find(c => c.name === "Entertainment")._id, amount: 5000, limit: 5000, month: "2023-12" }
        ]);
        console.log("Budgets Seeded");

        console.log("Seeding Complete!");
        process.exit();

    } catch (error) {
        console.error("Seeding Failed:", error);
        process.exit(1);
    }
};

seedData();
