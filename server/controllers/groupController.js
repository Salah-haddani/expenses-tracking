const Group = require("../models/Group");
const User = require("../models/User");

// @route   POST /api/groups
// @desc    Create a new group
const createGroup = async (req, res) => {
  const { name, description, memberUserIds } = req.body;
  const creatorId = req.user._id;

  try {
    const memberIds = [creatorId];
    if (memberUserIds && memberUserIds.length > 0) {
      const invitedUsers = await User.find({
        uniqueId: { $in: memberUserIds },
      });
      invitedUsers.forEach((user) => memberIds.push(user._id));
    }

    const newGroup = new Group({
      name,
      description,
      members: memberIds,
      creator: creatorId,
    });

    const createdGroup = await newGroup.save();

    res.status(201).json(createdGroup);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

// @route   GET /api/groups
// @desc    Get all groups for the authenticated user
const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(groups);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

// @route   GET /api/groups/:id
// @desc    Get a single group by ID
const getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate("members", "name email")
      .populate("creator", "name email");

    if (!group) {
      return res.status(404).json({ msg: "Group not found" });
    }

    if (
      !group.members.some(
        (member) => member._id.toString() === req.user._id.toString()
      )
    ) {
      return res.status(403).json({ msg: "Not authorized to view this group" });
    }

    res.json(group);
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Group not found" });
    }
    res.status(500).send("Server error");
  }
};

// @route   DELETE /api/groups/:id
// @desc    Delete a group
const deleteGroup = async (req, res) => {
  try {
    const groupId = req.params.id;
    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({ msg: "Group not found" });
    }

    // only the creator can delete the group
    if (group.creator.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ msg: "Not authorized to delete this group" });
    }

    // Delete all expenses and settlements associated with the group
    //
    await Expense.deleteMany({ group: groupId });

    await Settlement.deleteMany({ group: groupId });

    await group.deleteOne();

    res.status(200).json({ msg: "Group deleted successfully" });
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Group not found" });
    }
    res.status(500).send("Server error");
  }
};

module.exports = { createGroup, getGroups, getGroupById, deleteGroup };
