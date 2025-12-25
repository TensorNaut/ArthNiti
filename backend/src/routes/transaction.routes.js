const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
  exportTransactions,
  importTransactions,
} = require("../controllers/transaction.controller");

router.post("/", auth, createTransaction);
router.get("/", auth, getTransactions);
router.get("/export", auth, exportTransactions);
router.post("/import", auth, importTransactions);
router.put("/:id", auth, updateTransaction);
router.delete("/:id", auth, deleteTransaction);

module.exports = router;
