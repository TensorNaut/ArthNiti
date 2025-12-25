const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/accounts", require("./routes/account.routes"));
app.use("/api/categories", require("./routes/category.routes"));
app.use("/api/transactions", require("./routes/transaction.routes"));
app.use("/api/budgets", require("./routes/budget.routes"));
app.use("/api/dashboard", require("./routes/dashboard.routes"));

app.get("/", (req, res) => {
  res.send("ArthNiti Backend Running");
});

module.exports = app;
