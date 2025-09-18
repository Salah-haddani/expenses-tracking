const asyncHandler = require("express-async-handler");
const Task = require("../models/Task.js");
const Group = require("../models/Group.js");

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  const { title, description, groupId, assignedTo, dueDate } = req.body;

  if (!title || !groupId || !assignedTo || !dueDate) {
    res.status(400);
    throw new Error("Please include all required fields.");
  }

  const group = await Group.findById(groupId);
  if (!group) {
    res.status(404);
    throw new Error("Group not found");
  }

  const newTask = await Task.create({
    title,
    description,
    group: groupId,
    assignedTo,
    dueDate,
  });

  res.status(201).json(newTask);
});

// @desc    Get all tasks for a specific group
// @route   GET /api/tasks/group/:groupId
// @access  Private
const getTasksByGroup = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ group: req.params.groupId })
    .populate("assignedTo", "name")
    .sort({ createdAt: -1 });

  res.status(200).json(tasks);
});

// @desc    Update a task status
// @route   PUT /api/tasks/:taskId
// @access  Private
const updateTaskStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const task = await Task.findById(req.params.taskId);

  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  if (status && ["open", "in-progress", "completed"].includes(status)) {
    task.status = status;
  }

  const updatedTask = await task.save();
  res.status(200).json(updatedTask);
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:taskId
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.taskId);

  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  await task.remove();
  res.status(200).json({ message: "Task removed" });
});

module.exports = {
  createTask,
  getTasksByGroup,
  updateTaskStatus,
  deleteTask,
};
