const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const {
  setBudget,
  getBudgets,
  getBudgetSummary,
  deleteBudget,
} = require("../controllers/budget.controller");

router.post("/", auth, setBudget);
router.get("/", auth, getBudgets);
router.get("/summary", auth, getBudgetSummary);
router.delete("/:id", auth, deleteBudget);

module.exports = router;
