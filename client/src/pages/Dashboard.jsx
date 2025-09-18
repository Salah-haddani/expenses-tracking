import React, { useState, useEffect } from "react";
import Sidebar from "../components/layout/Sidebar.jsx";
import GroupCreationModal from "../components/groups/GroupCreationModal.jsx";
import GroupDetails from "../components/groups/GroupDetails.jsx";
import ExpensesList from "../components/groups/ExpensesList.jsx";
import AddExpenseModal from "../components/groups/AddExpenseModal.jsx";
import TasksList from "../components/groups/TasksList.jsx";
import AddTaskModal from "../components/groups/AddTaskModal.jsx";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext.jsx";

const API_BASE_URL = "http://localhost:5000/api/groups";
const TASKS_API_BASE_URL = "http://localhost:5000/api/tasks";

const Dashboard = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [groups, setGroups] = useState([]);
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [activeView, setActiveView] = useState("expenses");

  //  state variables to trigger re-fetches
  const [refreshExpensesTrigger, setRefreshExpensesTrigger] = useState(0);
  const [refreshTasksTrigger, setRefreshTasksTrigger] = useState(0);

  const fetchGroups = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };
      const response = await axios.get(API_BASE_URL, config);
      setGroups(response.data);
    } catch (err) {
      setError("Failed to fetch groups.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [token]);

  const handleSelectGroup = async (groupId) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      const res = await axios.get(`${API_BASE_URL}/${groupId}`, config);
      setSelectedGroup(res.data);
      setActiveView("expenses");
    } catch (err) {
      console.error("Failed to fetch group details:", err);
    }
  };

  const handleAddExpense = async (newExpense) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      await axios.post(
        "http://localhost:5000/api/expenses",
        { ...newExpense, groupId: selectedGroup._id },
        config
      );
      setIsAddExpenseModalOpen(false);
      // Trigger a refresh of the expenses list
      setRefreshExpensesTrigger((prev) => prev + 1);
    } catch (err) {
      console.error("Failed to add expense:", err);
    }
  };

  const handleAddTask = async (newTask) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      await axios.post(
        TASKS_API_BASE_URL,
        { ...newTask, groupId: selectedGroup._id },
        config
      );
      setIsAddTaskModalOpen(false);
      // Trigger a refresh of the tasks list without changing the view
      setRefreshTasksTrigger((prev) => prev + 1);
    } catch (err) {
      console.error("Failed to add task:", err);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar
        onOpenModal={() => setIsModalOpen(true)}
        groups={groups}
        loading={loading}
        error={error}
        onSelectGroup={handleSelectGroup}
      />

      {selectedGroup ? (
        <div className="flex flex-1">
          <div className="flex-1">
            <div className="flex justify-center p-4">
              <button
                onClick={() => setActiveView("expenses")}
                className={`py-2 px-6 font-semibold rounded-l-full transition-colors duration-300
                  ${
                    activeView === "expenses"
                      ? "bg-purple-600 text-white shadow-lg"
                      : "bg-white text-gray-700 hover:bg-gray-200"
                  }`}
              >
                Expenses
              </button>
              <button
                onClick={() => setActiveView("tasks")}
                className={`py-2 px-6 font-semibold rounded-r-full transition-colors duration-300
                  ${
                    activeView === "tasks"
                      ? "bg-purple-600 text-white shadow-lg"
                      : "bg-white text-gray-700 hover:bg-gray-200"
                  }`}
              >
                Tasks
              </button>
            </div>
            {activeView === "expenses" ? (
              <ExpensesList
                groupId={selectedGroup._id}
                groupMembers={selectedGroup.members}
                onOpenAddExpenseModal={() => setIsAddExpenseModalOpen(true)}
                refreshTrigger={refreshExpensesTrigger}
              />
            ) : (
              <TasksList
                groupId={selectedGroup._id}
                groupMembers={selectedGroup.members}
                onOpenAddTaskModal={() => setIsAddTaskModalOpen(true)}
                refreshTrigger={refreshTasksTrigger}
              />
            )}
          </div>
          <GroupDetails
            groupId={selectedGroup._id}
            refreshTrigger={refreshExpensesTrigger}
          />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-8 text-gray-400">
          <p>Select a group from the sidebar to view details and expenses.</p>
        </div>
      )}

      <GroupCreationModal
        isOpen={isModalOpen}
        onRequestClose={() => {
          setIsModalOpen(false);
          fetchGroups();
        }}
      />
      <AddExpenseModal
        isOpen={isAddExpenseModalOpen}
        onRequestClose={() => setIsAddExpenseModalOpen(false)}
        groupMembers={selectedGroup?.members}
        onAddExpense={handleAddExpense}
      />
      <AddTaskModal
        isOpen={isAddTaskModalOpen}
        onRequestClose={() => setIsAddTaskModalOpen(false)}
        groupMembers={selectedGroup?.members}
        onAddTask={handleAddTask}
      />
    </div>
  );
};

export default Dashboard;
