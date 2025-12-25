const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const {
  getDashboardSummary,
  getCategoryWiseExpense,
  getAccountBalances,
  getIncomeVsExpense,
} = require("../controllers/dashboard.controller");

router.get("/summary", auth, getDashboardSummary);
router.get("/category-expense", auth, getCategoryWiseExpense);
router.get("/accounts", auth, getAccountBalances);
router.get("/income-vs-expense", auth, getIncomeVsExpense);

module.exports = router;
