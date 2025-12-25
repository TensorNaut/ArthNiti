const User = require("../models/User");
const Account = require("../models/Account");
const Category = require("../models/Category");
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // --- SEED DEFAULT DATA ---
    try {
      const userId = user._id;

      // 1. Categories
      const categories = await Category.insertMany([
        { userId, name: "Salary", type: "income" },
        { userId, name: "Food", type: "expense" },
        { userId, name: "Transport", type: "expense" },
        { userId, name: "Entertainment", type: "expense" },
        { userId, name: "Shopping", type: "expense" }
      ]);

      // 2. Accounts
      const accounts = await Account.insertMany([
        { userId, name: "Cash", type: "cash", balance: 5000 },
        { userId, name: "Bank Account", type: "bank", balance: 25000 },
        { userId, name: "Credit Card", type: "card", balance: -5000 }
      ]);

      if (accounts && accounts.length > 0 && categories && categories.length > 0) {
        // 3. Transactions (Sample)
        await Transaction.insertMany([
          { userId, accountId: accounts[0]._id, categoryId: categories[0]._id, amount: 30000, type: "income", note: "Opening Balance / Salary", date: new Date() },
          { userId, accountId: accounts[0]._id, categoryId: categories[1]._id, amount: 500, type: "expense", note: "Welcome Lunch", date: new Date() }
        ]);

        // 4. Budgets (Sample)
        await Budget.insertMany([
          { userId, categoryId: categories[1]._id, limit: 10000, month: new Date().toISOString().slice(0, 7) }
        ]);
      }
    } catch (seedError) {
      console.error("Seeding failed during registration:", seedError);
      // Continue - let the user register even if seeding fails
    }

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("Registration Error:", error);
    res.status(500).json({ message: "Registration failed" });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // --- AUTO-SEED FOR EXISTING USERS ---
    try {
      const userId = user._id;
      const catCount = await Category.countDocuments({ userId });

      if (catCount === 0) {
        console.log(`Auto-seeding data for existing user: ${user.email}`);

        // 1. Categories
        const categories = await Category.insertMany([
          { userId, name: "Salary", type: "income" },
          { userId, name: "Food", type: "expense" },
          { userId, name: "Transport", type: "expense" },
          { userId, name: "Entertainment", type: "expense" },
          { userId, name: "Shopping", type: "expense" }
        ]);

        // 2. Accounts (Check first to avoid duplicates if partial data exists)
        const accountCount = await Account.countDocuments({ userId });
        if (accountCount === 0) {
          const accounts = await Account.insertMany([
            { userId, name: "Cash", type: "cash", balance: 5000 },
            { userId, name: "Bank Account", type: "bank", balance: 25000 },
            { userId, name: "Credit Card", type: "card", balance: -5000 }
          ]);

          if (accounts && accounts.length > 0 && categories && categories.length > 0) {
            // 3. Transactions (Only if we just created accounts & categories)
            await Transaction.insertMany([
              { userId, accountId: accounts[0]._id, categoryId: categories[0]._id, amount: 30000, type: "income", note: "Opening Balance / Salary", date: new Date() },
              { userId, accountId: accounts[0]._id, categoryId: categories[1]._id, amount: 500, type: "expense", note: "Welcome Lunch", date: new Date() }
            ]);

            // 4. Budgets
            await Budget.insertMany([
              { userId, categoryId: categories[1]._id, limit: 10000, month: new Date().toISOString().slice(0, 7) }
            ]);
          }
        }
      }
    } catch (seedError) {
      console.error("Auto-seeding failed during login:", seedError);
      // Continue - let the user login even if seeding fails
    }

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed" });
  }
};
