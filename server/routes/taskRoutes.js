const express = require("express");
const router = express.Router();
const {
  createTask,
  getTasksByGroup,
  updateTaskStatus,
  deleteTask,
} = require("../controllers/taskController.js");
const { protect } = require("../middleware/authMiddleware.js");

router.post("/", protect, createTask);
router.get("/group/:groupId", protect, getTasksByGroup);
router.put("/:taskId", protect, updateTaskStatus);
router.delete("/:taskId", protect, deleteTask);

module.exports = router;
