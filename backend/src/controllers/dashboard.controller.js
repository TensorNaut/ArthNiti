const Transaction = require("../models/Transaction");
const Account = require("../models/Account");
const Category = require("../models/Category");
const mongoose = require("mongoose");

// DASHBOARD SUMMARY
exports.getDashboardSummary = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);
    const { month } = req.query;

    if (!month) {
      return res.status(400).json({ message: "Month is required" });
    }

    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const incomeAgg = await Transaction.aggregate([
      {
        $match: {
          userId,
          type: "income",
          date: { $gte: startDate, $lt: endDate },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const expenseAgg = await Transaction.aggregate([
      {
        $match: {
          userId,
          type: "expense",
          date: { $gte: startDate, $lt: endDate },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const totalIncome = incomeAgg[0]?.total || 0;
    const totalExpense = expenseAgg[0]?.total || 0;

    // Calculate Total Asset Balance from Accounts
    const accountAgg = await Account.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: "$balance" } } }
    ]);
    const totalBalance = accountAgg[0]?.total || 0;

    res.json({
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense, // Cash Flow
      totalBalance // Actual Assets
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);
    res.status(500).json({ message: "Failed to fetch dashboard summary" });
  }
};

// CATEGORY-WISE EXPENSE
exports.getCategoryWiseExpense = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);
    const { month } = req.query;

    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);



    const data = await Transaction.aggregate([
      {
        $match: {
          userId,
          type: "expense",
          date: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: "$categoryId",
          total: { $sum: "$amount" },
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $project: {
          category: "$category.name",
          total: 1,
        },
      },
    ]);

    res.json(data);
  } catch (error) {
    console.error("Category expense error:", error);
    res.status(500).json({ message: "Failed to fetch category expenses" });
  }
};

// INCOME VS EXPENSE - Weekly Data for Chart
exports.getIncomeVsExpense = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);

    // Get last 7 days - using UTC dates for consistency
    const now = new Date();
    const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);

    console.log("Chart date range:", startDate.toISOString(), "to", endDate.toISOString());

    // First, let's check what transactions exist in the date range
    const transactions = await Transaction.find({
      userId,
      date: { $gte: startDate, $lte: endDate },
    }).select("date type amount");

    console.log("Transactions found:", transactions.length, transactions);

    const data = await Transaction.aggregate([
      {
        $match: {
          userId,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$date", timezone: "Asia/Kolkata" } },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]);

    console.log("Aggregated data:", JSON.stringify(data, null, 2));

    // Create a map of dates to income/expense
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const result = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(startDate.getTime()); // Clone using getTime() to avoid mutation
      d.setDate(d.getDate() + i);

      // Use local date formatting to match Asia/Kolkata timezone in aggregation
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      const dayName = dayNames[d.getDay()];

      const incomeEntry = data.find(
        (item) => item._id.date === dateStr && item._id.type === "income"
      );
      const expenseEntry = data.find(
        (item) => item._id.date === dateStr && item._id.type === "expense"
      );

      result.push({
        name: dayName,
        date: dateStr,
        income: incomeEntry?.total || 0,
        expense: expenseEntry?.total || 0,
      });
    }

    console.log("Final result:", JSON.stringify(result, null, 2));

    res.json(result);
  } catch (error) {
    console.error("Income vs Expense error:", error);
    res.status(500).json({ message: "Failed to fetch income vs expense data" });
  }
};

// ACCOUNT-WISE BALANCE
exports.getAccountBalances = async (req, res) => {
  try {
    const accounts = await Account.find({
      userId: req.user.userId,
    }).select("name balance type");

    res.json(accounts);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch account balances" });
  }
};
