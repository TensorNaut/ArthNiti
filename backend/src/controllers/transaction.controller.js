const Transaction = require("../models/Transaction");
const Account = require("../models/Account");
const Category = require("../models/Category");

// CREATE TRANSACTION
exports.createTransaction = async (req, res) => {
  try {
    const { accountId, categoryId, type, amount, note, date } = req.body;

    const account = await Account.findOne({
      _id: accountId,
      userId: req.user.userId,
    });

    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }

    const category = await Category.findOne({
      _id: categoryId,
      userId: req.user.userId,
      type,
    });

    if (!category) {
      return res.status(400).json({ message: "Invalid category" });
    }

    // Update account balance
    if (type === "income") {
      account.balance += amount;
    } else {
      account.balance -= amount;
    }
    await account.save();

    const transaction = await Transaction.create({
      userId: req.user.userId,
      accountId,
      categoryId,
      type,
      amount,
      note,
      date,
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: "Failed to create transaction" });
  }
};

// GET ALL TRANSACTIONS
exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      userId: req.user.userId,
    })
      .populate("accountId", "name")
      .populate("categoryId", "name type")
      .sort({ date: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
};

// UPDATE TRANSACTION
exports.updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, note, date } = req.body;

    const transaction = await Transaction.findOne({
      _id: id,
      userId: req.user.userId,
    });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const account = await Account.findById(transaction.accountId);

    // Rollback old amount
    if (transaction.type === "income") {
      account.balance -= transaction.amount;
    } else {
      account.balance += transaction.amount;
    }

    // Apply new amount
    if (transaction.type === "income") {
      account.balance += amount;
    } else {
      account.balance -= amount;
    }

    await account.save();

    transaction.amount = amount;
    transaction.note = note;
    transaction.date = date;

    await transaction.save();

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: "Failed to update transaction" });
  }
};

// DELETE TRANSACTION
exports.deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({
      _id: id,
      userId: req.user.userId,
    });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const account = await Account.findById(transaction.accountId);

    // Rollback balance
    if (transaction.type === "income") {
      account.balance -= transaction.amount;
    } else {
      account.balance += transaction.amount;
    }

    await account.save();
    await transaction.deleteOne();

    res.json({ message: "Transaction deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete transaction" });
  }
};

// EXPORT TRANSACTIONS (CSV)
exports.exportTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      userId: req.user.userId,
    })
      .populate("accountId", "name")
      .populate("categoryId", "name type")
      .sort({ date: -1 });

    // Generate CSV
    const headers = ["Date", "Description", "Category", "Account", "Type", "Amount"];
    const csvRows = [headers.join(",")];

    transactions.forEach((tx) => {
      const row = [
        new Date(tx.date).toISOString().split("T")[0],
        `"${(tx.note || "").replace(/"/g, '""')}"`,
        `"${tx.categoryId?.name || "Uncategorized"}"`,
        `"${tx.accountId?.name || "Unknown"}"`,
        tx.type,
        tx.amount,
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = csvRows.join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=transactions.csv");
    res.send(csvContent);
  } catch (error) {
    console.error("Export error:", error);
    res.status(500).json({ message: "Failed to export transactions" });
  }
};

// IMPORT TRANSACTIONS (CSV)
exports.importTransactions = async (req, res) => {
  try {
    const { csvData } = req.body;

    if (!csvData) {
      return res.status(400).json({ message: "No CSV data provided" });
    }

    const lines = csvData.split("\n").filter((line) => line.trim());
    if (lines.length < 2) {
      return res.status(400).json({ message: "CSV must have at least a header and one data row" });
    }

    // Skip header row
    const dataRows = lines.slice(1);
    const userId = req.user.userId;

    // Get user's categories and accounts for mapping
    const categories = await Category.find({ userId });
    const accounts = await Account.find({ userId });

    if (accounts.length === 0) {
      return res.status(400).json({ message: "You must have at least one account to import transactions" });
    }

    const results = { success: 0, failed: 0, errors: [] };
    const defaultAccount = accounts[0];

    for (let i = 0; i < dataRows.length; i++) {
      try {
        // Simple CSV parsing (handles quoted fields)
        const row = dataRows[i].match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g) || [];
        const cleanRow = row.map((field) => field.replace(/^"|"$/g, "").replace(/""/g, '"'));

        const [dateStr, note, categoryName, accountName, type, amountStr] = cleanRow;

        // Validate required fields
        if (!dateStr || !type || !amountStr) {
          results.errors.push(`Row ${i + 2}: Missing required fields`);
          results.failed++;
          continue;
        }

        const amount = parseFloat(amountStr);
        if (isNaN(amount) || amount <= 0) {
          results.errors.push(`Row ${i + 2}: Invalid amount`);
          results.failed++;
          continue;
        }

        const txType = type.toLowerCase();
        if (!["income", "expense"].includes(txType)) {
          results.errors.push(`Row ${i + 2}: Invalid type (must be 'income' or 'expense')`);
          results.failed++;
          continue;
        }

        // Find or use default category
        let category = categories.find(
          (c) => c.name.toLowerCase() === (categoryName || "").toLowerCase() && c.type === txType
        );
        if (!category) {
          // Create category if it doesn't exist
          category = await Category.create({
            userId,
            name: categoryName || (txType === "income" ? "Other Income" : "Other Expense"),
            type: txType,
          });
          categories.push(category);
        }

        // Find or use default account
        let account = accounts.find((a) => a.name.toLowerCase() === (accountName || "").toLowerCase());
        if (!account) {
          account = defaultAccount;
        }

        // Update account balance
        if (txType === "income") {
          account.balance += amount;
        } else {
          account.balance -= amount;
        }
        await account.save();

        // Create transaction
        await Transaction.create({
          userId,
          accountId: account._id,
          categoryId: category._id,
          type: txType,
          amount,
          note: note || "",
          date: new Date(dateStr),
        });

        results.success++;
      } catch (rowError) {
        results.errors.push(`Row ${i + 2}: ${rowError.message}`);
        results.failed++;
      }
    }

    res.json({
      message: `Import complete: ${results.success} successful, ${results.failed} failed`,
      ...results,
    });
  } catch (error) {
    console.error("Import error:", error);
    res.status(500).json({ message: "Failed to import transactions" });
  }
};
