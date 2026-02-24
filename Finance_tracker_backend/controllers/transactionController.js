// controllers/transactionController.js
const Transaction = require("../models/transaction");
const Category = require("../models/category");
const User = require("../models/user");
const {
  transactionSchema,
  updateTransactionSchema,
} = require("../helper/schema");
const { Op } = require("sequelize");

exports.createTransaction = async (req, res) => {
  try {
    const { error, value } = transactionSchema.validate(req.body, {
      stripUnknown: true,
      abortEarly: false,
    });

    if (error) {
      return res.status(400).json({
        errors: error.details.map((d) => d.message),
      });
    }

    const { categoryId, amount, type, date, description } = value;
    const userId = req.user.id;

    const category = await Category.findOne({
      where: { id: categoryId, userId },
    });

    if (!category) {
      return res
        .status(403)
        .json({ error: "Category not found or does not belong to you" });
    }

    const transaction = await Transaction.create({
      userId,
      categoryId,
      amount,
      type,
      date,
      description: description?.trim() || null,
    });

    return res.status(201).json({
      message: "Transaction created successfully",
      // transaction
    });
  } catch (err) {
    console.error("Error creating transaction:", err);
    return res
      .status(500)
      .json({ error: "Server error while creating transaction" });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 20;
    const offset = (page - 1) * pageSize;

    const { rows: transactions, count: total } =
      await Transaction.findAndCountAll({
        where: { userId },
        include: [{ model: Category, attributes: ["id", "name"] }],
        order: [["date", "DESC"]],
        limit: pageSize,
        offset,
      });

    return res.status(200).json({
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      transactions,
    });
  } catch (err) {
    console.error("Error fetching transactions:", err);
    return res
      .status(500)
      .json({ error: "Server error while fetching transactions" });
  }
};

exports.getTransactionById = async (req, res) => {
  try {
    const userId = req.user.id;
    const transactionId = req.params.id;

    // Find the transaction and ensure it belongs to the user
    const transaction = await Transaction.findOne({
      where: { id: transactionId, userId },
      include: [{ model: Category, attributes: ["id", "name"] }],
    });

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    return res.status(200).json({ transaction });
  } catch (err) {
    console.error("Error fetching transaction:", err);
    return res
      .status(500)
      .json({ error: "Server error while fetching transaction" });
  }
};

exports.updateTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const transactionId = req.params.id;

    // 1️⃣ Find the transaction and check ownership
    const transaction = await Transaction.findOne({
      where: { id: transactionId, userId },
    });

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    // 2️⃣ Validate input
    const { error, value } = updateTransactionSchema.validate(req.body, {
      stripUnknown: true,
      abortEarly: false,
    });

    if (error) {
      return res.status(400).json({
        errors: error.details.map((d) => d.message),
      });
    }

    // 3️⃣ If categoryId is updated, ensure it belongs to the user
    if (value.categoryId) {
      const category = await Category.findOne({
        where: { id: value.categoryId, userId },
      });
      if (!category) {
        return res
          .status(403)
          .json({ error: "Category does not belong to you" });
      }
    }

    // 4️⃣ Apply updates
    Object.assign(transaction, value);
    await transaction.save();

    return res.status(200).json({
      message: "Transaction updated successfully",
      // transaction
    });
  } catch (err) {
    console.error("Error updating transaction:", err);
    return res
      .status(500)
      .json({ error: "Server error while updating transaction" });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const transactionId = req.params.id;

    // Find transaction and check ownership
    const transaction = await Transaction.findOne({
      where: { id: transactionId, userId },
    });

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    await transaction.destroy();

    return res
      .status(200)
      .json({ message: "Transaction deleted successfully" });
  } catch (err) {
    console.error("Error deleting transaction:", err);
    return res
      .status(500)
      .json({ error: "Server error while deleting transaction" });
  }
};

exports.getTransactionsWithFilters = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "User not found" });

    let { categoryId, type, startDate, endDate, page, pageSize } = req.query;

    page = parseInt(page) || 1;
    pageSize = parseInt(pageSize) || 20;
    const offset = (page - 1) * pageSize;

    // Category
    if (categoryId !== undefined) {
      categoryId = parseInt(categoryId);
      if (isNaN(categoryId))
        return res.status(400).json({ error: "categoryId must be a number" });
    }

    // Type
    if (type && !["income", "expense"].includes(type))
      return res
        .status(400)
        .json({ error: "type must be 'income' or 'expense'" });

    // UTC-safe dates
    const start = startDate ? new Date(`${startDate}T00:00:00Z`) : null;
    const end = endDate ? new Date(`${endDate}T23:59:59Z`) : null;
    if ((startDate && isNaN(start)) || (endDate && isNaN(end)))
      return res.status(400).json({ error: "Invalid date format" });

    if (start && end && end < start) {
      return res.status(400).json({
        error: "endDate cannot be earlier than startDate",
      });
    }

    // Build where clause
    const whereClause = { userId };
    if (categoryId) whereClause.categoryId = categoryId;
    if (type) whereClause.type = type;
    if (start && end) whereClause.date = { [Op.gte]: start, [Op.lte]: end };
    else if (start) whereClause.date = { [Op.gte]: start };
    else if (end) whereClause.date = { [Op.lte]: end };

    // Fetch transactions (paginated)
    const { rows: transactions, count: total } =
      await Transaction.findAndCountAll({
        where: whereClause,
        include: [{ model: Category, attributes: ["id", "name"] }],
        order: [["date", "DESC"]],
        limit: pageSize,
        offset,
      });

    // Totals: only calculate if type filter is NOT provided
    let totalIncome = 0,
      totalExpense = 0,
      balance = 0;
    if (!type) {
      totalIncome =
        (await Transaction.sum("amount", {
          where: { ...whereClause, type: "income" },
        })) || 0;
      totalExpense =
        (await Transaction.sum("amount", {
          where: { ...whereClause, type: "expense" },
        })) || 0;
      balance = totalIncome - totalExpense;
    }

    return res.status(200).json({
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      totalIncome,
      totalExpense,
      balance,
      transactions,
    });
  } catch (err) {
    console.error("Error fetching filtered transactions:", err);
    return res
      .status(500)
      .json({ error: "Server error while fetching transactions" });
  }
};
