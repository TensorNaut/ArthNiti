const Account = require("../models/Account");

// CREATE ACCOUNT
exports.createAccount = async (req, res) => {
  try {
    const { name, type, balance } = req.body;

    const account = await Account.create({
      userId: req.user.userId,
      name,
      type,
      balance: balance || 0,
    });

    res.status(201).json(account);
  } catch (error) {
    res.status(500).json({ message: "Failed to create account" });
  }
};

// GET ALL ACCOUNTS (FOR LOGGED IN USER)
exports.getAccounts = async (req, res) => {
  try {
    const userId = req.user.userId;
    let accounts = await Account.find({ userId });

    // LAZY SEEDING: If no accounts exist, create defaults
    if (accounts.length === 0) {
      console.log("No accounts found. Seeding defaults for user:", userId);
      accounts = await Account.insertMany([
        { userId, name: "Cash", type: "cash", balance: 5000 },
        { userId, name: "Bank Account", type: "bank", balance: 25000 },
        { userId, name: "Credit Card", type: "card", balance: -5000 }
      ]);
    }

    res.json(accounts);
  } catch (error) {
    console.error("Get accounts error:", error);
    res.status(500).json({ message: "Failed to fetch accounts" });
  }
};

// UPDATE ACCOUNT
exports.updateAccount = async (req, res) => {
  try {
    const { id } = req.params;

    const account = await Account.findOneAndUpdate(
      { _id: id, userId: req.user.userId },
      req.body,
      { new: true }
    );

    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }

    res.json(account);
  } catch (error) {
    res.status(500).json({ message: "Failed to update account" });
  }
};

// DELETE ACCOUNT
exports.deleteAccount = async (req, res) => {
  try {
    const { id } = req.params;

    const account = await Account.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
    });

    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }

    res.json({ message: "Account deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete account" });
  }
};
