const asyncHandler = require("express-async-handler");
const Expense = require("../models/Expense.js");
const Settlement = require("../models/Settlement.js");

// @desc    Create a new expense
// @route   POST /api/expenses
// @access  Private
const createExpense = asyncHandler(async (req, res) => {
  const { title, description, amount, paidBy, groupId, splits } = req.body;

  if (!title || !amount || !paidBy || !groupId || !splits) {
    res.status(400);
    throw new Error("Please include all required fields");
  }

  // Check if the user making the request is a member of the group
  // and verify the paidBy user is actually a member.
  if (req.user.id !== paidBy) {
  }

  const newExpense = await Expense.create({
    title,
    description,
    amount,
    paidBy,
    group: groupId,
    splits,
  });

  res.status(201).json(newExpense);
});

// @desc    Get all expenses for a specific group
// @route   GET /api/expenses/group/:groupId
// @access  Private
const getExpensesByGroup = asyncHandler(async (req, res) => {
  const expenses = await Expense.find({ group: req.params.groupId })
    .populate("paidBy", "name")
    .populate({
      path: "group",
      select: "name members",
      populate: {
        path: "members",
        select: "name email",
      },
    })
    .sort({ createdAt: -1 }); // Sort by newest first

  res.status(200).json(expenses);
});

// @desc    Create a new settlement
// @route   POST /api/expenses/settle
// @access  Private
const settleUp = asyncHandler(async (req, res) => {
  const { group, payer, receiver, amount, balancesBefore } = req.body;

  if (!group || !payer || !receiver || !amount) {
    res.status(400);
    throw new Error("Please include all required fields.");
  }

  const settlement = await Settlement.create({
    group,
    payer,
    receiver,
    amount,
    balancesBefore,
  });

  res.status(201).json(settlement);
});

// @desc    Get all settlements for a specific group
// @route   GET /api/expenses/settlements/:groupId
// @access  Private
const getSettlementsByGroup = asyncHandler(async (req, res) => {
  const settlements = await Settlement.find({ group: req.params.groupId })
    .populate("payer", "name")
    .populate("receiver", "name")
    .sort({ createdAt: -1 });

  res.status(200).json(settlements);
});

module.exports = {
  createExpense,
  getExpensesByGroup,
  settleUp,
  getSettlementsByGroup,
};
