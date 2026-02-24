const Transaction = require("../models/transaction");
const Category = require("../models/category");


exports.getDashboardStats = async (req, res) => {
  try {
    const user = req.user; 
    if (!user) return res.status(401).json({ error: "User not found" });

    const userId = user.id;

    // Calculate totals
    const totalIncome = await Transaction.sum("amount", {
      where: { userId, type: "income" },
    });
    const totalExpense = await Transaction.sum("amount", {
      where: { userId, type: "expense" },
    });
    const income = totalIncome || 0;
    const expense = totalExpense || 0;
    const balance = income - expense;

    // Fetch recent 5 transactions
    const recentTransactions = await Transaction.findAll({
      where: { userId },
      include: [{ model: Category, attributes: ["id", "name"] }],
      order: [["date", "DESC"]],
      limit: 5,
    });

    return res.status(200).json({
      totalIncome: income,
      totalExpense: expense,
      balance,
      recentTransactions,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return res.status(500).json({ error: "Server error while fetching dashboard stats" });
  }
};