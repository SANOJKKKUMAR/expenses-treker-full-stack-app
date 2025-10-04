const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { Sequelize, DataTypes } = require("sequelize");

// ================== Database Connection ==================
const sequelize = new Sequelize("expenses", "root", "Sanoj@500r7", {
  host: "localhost",
  dialect: "mysql", // Change to 'postgres' if using PostgreSQL
});

// ================== Expense Model ==================
const Expense = sequelize.define("Expense", {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  date: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

// ================== Express App Setup ==================
const app = express();
app.use(cors());
app.use(bodyParser.json());

// ================== Routes ==================

// ✅ Get all expenses
app.get("/api/expenses", async (req, res) => {
  try {
    const expenses = await Expense.findAll();
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Add new expense
app.post("/api/expenses", async (req, res) => {
  try {
    const { title, amount, category } = req.body;
    const date = new Date().toLocaleDateString();
    const newExpense = await Expense.create({ title, amount, category, date });
    res.json(newExpense);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Update expense
app.put("/api/expenses/:id", async (req, res) => {
  try {
    const { title, amount, category } = req.body;
    const expense = await Expense.findByPk(req.params.id);
    if (expense) {
      expense.title = title;
      expense.amount = amount;
      expense.category = category;
      expense.date = new Date().toLocaleDateString();
      await expense.save();
      res.json(expense);
    } else {
      res.status(404).json({ error: "Expense not found" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Delete expense
app.delete("/api/expenses/:id", async (req, res) => {
  try {
    const expense = await Expense.findByPk(req.params.id);
    if (expense) {
      await expense.destroy();
      res.json({ message: "Expense deleted" });
    } else {
      res.status(404).json({ error: "Expense not found" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ================== Start Server ==================
sequelize
  .sync()
  .then(() => {
    app.listen(5000, () => {
      console.log("✅ Server running at http://localhost:5000");
    });
  })
  .catch((err) => {
    console.error("❌ Database connection failed:", err);
  });
