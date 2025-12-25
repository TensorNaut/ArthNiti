const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const {
  createAccount,
  getAccounts,
  updateAccount,
  deleteAccount,
} = require("../controllers/account.controller");

router.post("/", auth, createAccount);
router.get("/", auth, getAccounts);
router.put("/:id", auth, updateAccount);
router.delete("/:id", auth, deleteAccount);

module.exports = router;
