import React, { useState, useEffect } from "react";
import axios from "axios";
import { X, Plus, Users, Group, Edit } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext.jsx";

const API_BASE_URL = "http://localhost:5000/api/groups";

const GroupCreationModal = ({ isOpen, onRequestClose }) => {
  const { user, token } = useAuth();
  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [memberUserIds, setMemberUserIds] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Use a useEffect to reset the form state when the modal opens
  useEffect(() => {
    if (isOpen) {
      setGroupName("");
      setDescription("");
      setMemberUserIds("");
      setSuccess("");
      setError("");
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Split the comma-separated string into an array of IDs
      const userIdsArray = memberUserIds
        .split(",")
        .map((id) => id.trim())
        .filter((id) => id.length > 0);
      const payload = {
        name: groupName,
        description,
        memberUserIds: userIdsArray, // Corrected payload field to send unique IDs
      };

      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      };

      await axios.post(API_BASE_URL, payload, config);
      setSuccess("Group created successfully!");
      setLoading(false);

      setTimeout(onRequestClose, 1500);
    } catch (err) {
      setLoading(false);
      if (err.response && err.response.data && err.response.data.msg) {
        setError(err.response.data.msg);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg transform transition-transform duration-300 scale-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Create New Group</h2>
          <button
            onClick={onRequestClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-xl mb-4 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100 text-green-700 p-3 rounded-xl mb-4 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <label
              htmlFor="groupName"
              className="absolute -top-3 left-4 bg-white px-1 text-sm text-gray-600"
            >
              Group Name
            </label>
            <input
              type="text"
              id="groupName"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200"
              placeholder="e.g., 'Roommates' or 'Travel Fund'"
              required
            />
          </div>

          <div className="relative">
            <label
              htmlFor="description"
              className="absolute -top-3 left-4 bg-white px-1 text-sm text-gray-600"
            >
              Description (Optional)
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200"
              rows="3"
              placeholder="e.g., 'Expenses for our next trip'"
            ></textarea>
          </div>

          <div className="relative">
            <label
              htmlFor="memberUserIds"
              className="absolute -top-3 left-4 bg-white px-1 text-sm text-gray-600"
            >
              Member User IDs
            </label>
            <input
              type="text"
              id="memberUserIds"
              value={memberUserIds}
              onChange={(e) => setMemberUserIds(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200"
              placeholder="Enter emails separated by commas"
            />
            <p className="text-xs text-gray-500 mt-1">
              Separate multiple IDs with commas. You are automatically added.
            </p>
          </div>

          <button
            type="submit"
            className={`w-full py-3 rounded-xl font-bold text-white shadow-md transition-all duration-300 ${
              loading
                ? "bg-purple-400 cursor-not-allowed"
                : "bg-purple-600 hover:bg-purple-700"
            }`}
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Group"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default GroupCreationModal;
