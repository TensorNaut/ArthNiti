const Category = require("../models/Category");

// CREATE CATEGORY
exports.createCategory = async (req, res) => {
  try {
    const { name, type } = req.body;

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({ message: "Invalid category type" });
    }

    const category = await Category.create({
      userId: req.user.userId,
      name,
      type,
    });

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: "Failed to create category" });
  }
};

// GET ALL CATEGORIES (FOR USER)
exports.getCategories = async (req, res) => {
  try {
    const userId = req.user.userId;
    let categories = await Category.find({ userId });

    // LAZY SEEDING: If no categories exist, create defaults
    if (categories.length === 0) {
      console.log("No categories found. Seeding defaults for user:", userId);
      categories = await Category.insertMany([
        // Income Categories
        { userId, name: "Salary", type: "income" },
        { userId, name: "Freelance", type: "income" },
        { userId, name: "Investments", type: "income" },
        { userId, name: "Bonus", type: "income" },
        { userId, name: "Rental Income", type: "income" },
        { userId, name: "Gifts Received", type: "income" },
        { userId, name: "Refunds", type: "income" },
        { userId, name: "Side Business", type: "income" },
        // Expense Categories
        { userId, name: "Food & Dining", type: "expense" },
        { userId, name: "Groceries", type: "expense" },
        { userId, name: "Transportation", type: "expense" },
        { userId, name: "Fuel/Gas", type: "expense" },
        { userId, name: "Shopping", type: "expense" },
        { userId, name: "Entertainment", type: "expense" },
        { userId, name: "Utilities", type: "expense" },
        { userId, name: "Healthcare", type: "expense" },
        { userId, name: "Education", type: "expense" },
        { userId, name: "Rent/Mortgage", type: "expense" },
        { userId, name: "Insurance", type: "expense" },
        { userId, name: "Travel", type: "expense" },
        { userId, name: "Subscriptions", type: "expense" },
        { userId, name: "Personal Care", type: "expense" },
        { userId, name: "Gifts & Donations", type: "expense" },
      ]);
    }

    res.json(categories);
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({ message: "Failed to fetch categories" });
  }
};

// UPDATE CATEGORY
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findOneAndUpdate(
      { _id: id, userId: req.user.userId },
      req.body,
      { new: true }
    );

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.json(category);
  } catch (error) {
    res.status(500).json({ message: "Failed to update category" });
  }
};

// DELETE CATEGORY
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
    });

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete category" });
  }
};
