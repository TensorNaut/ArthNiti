const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");
const mongoose = require("mongoose");

// CREATE / UPDATE BUDGET (UPSERT)
exports.setBudget = async (req, res) => {
  try {
    const { categoryId, month, limit } = req.body;

    const budget = await Budget.findOneAndUpdate(
      {
        userId: req.user.userId,
        categoryId,
        month,
      },
      {
        limit,
      },
      {
        upsert: true,
        new: true,
      }
    );

    res.json(budget);
  } catch (error) {
    console.error("Set budget error:", error);
    res.status(500).json({ message: "Failed to set budget" });
  }
};

// GET ALL BUDGETS FOR A MONTH
exports.getBudgets = async (req, res) => {
  try {
    const { month } = req.query;

    const budgets = await Budget.find({
      userId: req.user.userId,
      month,
    }).populate("categoryId", "name");

    res.json(budgets);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch budgets" });
  }
};

// BUDGET VS ACTUAL (IMPORTANT)
exports.getBudgetSummary = async (req, res) => {
  try {
    const { month } = req.query;
    // Convert userId to ObjectId for aggregation
    const userId = new mongoose.Types.ObjectId(req.user.userId);

    if (!month) {
      return res.status(400).json({ message: "Month is required" });
    }

    const budgets = await Budget.find({
      userId: req.user.userId,
      month,
    }).populate("categoryId", "name");

    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const summary = [];

    for (const budget of budgets) {
      if (!budget.categoryId) {
        continue;
      }

      const spentAgg = await Transaction.aggregate([
        {
          $match: {
            userId, // Now correctly an ObjectId
            categoryId: budget.categoryId._id,
            type: "expense",
            date: {
              $gte: startDate,
              $lt: endDate,
            },
          },
        },
        {
          $group: {
            _id: null,
            totalSpent: { $sum: "$amount" },
          },
        },
      ]);

      const spent = spentAgg.length > 0 ? spentAgg[0].totalSpent : 0;

      summary.push({
        _id: budget._id,
        categoryId: budget.categoryId._id,
        category: budget.categoryId.name,
        budget: budget.limit,
        month: budget.month,
        spent,
        remaining: budget.limit - spent,
      });
    }

    res.json(summary);
  } catch (error) {
    console.error("Budget summary error:", error);
    res.status(500).json({ message: "Failed to compute budget summary" });
  }
};

// DELETE BUDGET
exports.deleteBudget = async (req, res) => {
  try {
    const { id } = req.params;

    const budget = await Budget.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
    });

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.json({ message: "Budget deleted successfully" });
  } catch (error) {
    console.error("Delete budget error:", error);
    res.status(500).json({ message: "Failed to delete budget" });
  }
};
