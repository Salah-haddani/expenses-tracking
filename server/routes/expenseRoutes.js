const express = require("express");
const router = express.Router();
const {
  createExpense,
  getExpensesByGroup,
  settleUp,
  getSettlementsByGroup,
} = require("../controllers/expenseController.js");
const { protect } = require("../middleware/authMiddleware.js");

router.post("/", protect, createExpense);
router.get("/group/:groupId", protect, getExpensesByGroup);
router.post("/settle", protect, settleUp);
router.get("/settlements/:groupId", protect, getSettlementsByGroup);

module.exports = router;
