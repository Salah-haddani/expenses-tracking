import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext.jsx";
import {
  PlusCircle,
  Loader2,
  Frown,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";

const API_BASE_URL = "http://localhost:5000/api/tasks";

const TasksList = ({
  groupId,
  groupMembers,
  onOpenAddTaskModal,
  refreshTrigger,
}) => {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    if (!groupId) return;
    setLoading(true);
    setError("");
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      const res = await axios.get(`${API_BASE_URL}/group/${groupId}`, config);
      setTasks(res.data);
    } catch (err) {
      setError("Failed to load tasks.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [groupId, token, refreshTrigger]);

  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      };
      await axios.put(
        `${API_BASE_URL}/${taskId}`,
        { status: newStatus },
        config
      );
      fetchTasks();
    } catch (err) {
      setError("Failed to update task status.");
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      await axios.delete(`${API_BASE_URL}/${taskId}`, config);
      fetchTasks();
    } catch (err) {
      setError("Failed to delete task.");
      console.error(err);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle size={20} className="text-green-500" />;
      case "in-progress":
        return <Clock size={20} className="text-yellow-500" />;
      case "open":
      default:
        return <XCircle size={20} className="text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "in-progress":
        return "bg-yellow-100 text-yellow-700";
      case "open":
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-gray-500">
        <Loader2 className="animate-spin mr-2" /> Loading tasks...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-red-500">
        <Frown size={24} className="mr-2" /> {error}
      </div>
    );
  }

  return (
    <div className="p-8 flex-1">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Tasks</h2>
        <button
          onClick={onOpenAddTaskModal}
          className="flex items-center px-4 py-2 text-white bg-purple-600 rounded-full transition-colors hover:bg-purple-700"
        >
          <PlusCircle size={20} className="mr-2" />
          Add Task
        </button>
      </div>

      <div className="space-y-4 h-[calc(100vh-230px)] overflow-y-auto">
        {tasks.length === 0 ? (
          <p className="text-gray-500 text-center">
            No tasks have been added to this group yet.
          </p>
        ) : (
          tasks.map((task) => (
            <div key={task._id} className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-lg font-semibold text-gray-800">
                    {task.title}
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    {task.description}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    <span className="font-semibold">Assigned to:</span>{" "}
                    {task.assignedTo?.name || "Unknown"}
                  </p>
                  <p className="text-xs text-gray-500">
                    <span className="font-semibold">Due:</span>{" "}
                    {new Date(task.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                      task.status
                    )} capitalize`}
                  >
                    {task.status}
                  </span>
                  <div className="flex space-x-2">
                    {task.status !== "completed" && (
                      <button
                        onClick={() =>
                          handleUpdateStatus(task._id, "completed")
                        }
                        className="text-green-500 hover:text-green-700 transition-colors"
                        title="Mark as Completed"
                      >
                        <CheckCircle size={20} />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteTask(task._id)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                      title="Delete Task"
                    >
                      <XCircle size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TasksList;
