import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { PlusCircle, Loader2, Frown, X } from "lucide-react";

const API_BASE_URL = "http://localhost:5000/api/expenses";

const ExpenseDetailsModal = ({
  expense,
  isOpen,
  onRequestClose,
  groupMembers,
}) => {
  const getMemberName = (memberId) => {
    return groupMembers?.find((m) => m._id === memberId)?.name || "Unknown";
  };

  const getMyBalance = (memberId) => {
    return expense.splits[memberId] || 0;
  };

  if (!isOpen || !expense) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg transform transition-transform duration-300 scale-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">{expense.title}</h2>
          <button
            onClick={onRequestClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-2">
          Added by: {getMemberName(expense.paidBy._id)} on{" "}
          {new Date(expense.createdAt).toLocaleDateString()}
        </p>
        <p className="text-lg text-gray-600 mb-4">{expense.description}</p>

        <div className="flex justify-between items-center bg-purple-100 p-4 rounded-xl mb-6">
          <div>
            <p className="text-sm font-semibold text-purple-700">
              Total Amount
            </p>
            <p className="text-2xl font-bold text-purple-800">
              ${expense.amount.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-purple-700">Paid by</p>
            <p className="text-lg font-bold text-purple-800">
              {expense.paidBy.name}
            </p>
          </div>
        </div>

        <h3 className="text-lg font-semibold text-gray-700 mb-3">
          Split Details
        </h3>
        <ul className="space-y-2">
          {groupMembers.map((member) => (
            <li
              key={member._id}
              className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
            >
              <span className="text-gray-700">{member.name}</span>
              <span className="font-semibold text-gray-800">
                ${(expense.splits[member._id] || 0).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const ExpensesList = ({
  groupId,
  groupMembers,
  onOpenAddExpenseModal,
  refreshTrigger,
}) => {
  const { token, user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);

  const fetchExpenses = async () => {
    if (!groupId) return;
    setLoading(true);
    setError("");
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      const res = await axios.get(`${API_BASE_URL}/group/${groupId}`, config);
      setExpenses(res.data);
    } catch (err) {
      setError("Failed to load expenses.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [groupId, token, refreshTrigger]);

  const handleItemClick = (expense) => {
    setSelectedExpense(expense);
    setIsDetailsModalOpen(true);
  };

  const getBalance = (expense) => {
    // FIX 1: The backend populates paidBy, so we access its _id property.
    const paidByYou = expense.paidBy._id === user?._id;
    const yourShare = expense.splits[user?._id] || 0;
    const totalAmount = expense.amount;

    if (paidByYou) {
      const lentAmount = totalAmount - yourShare;
      return { type: "Lent", amount: lentAmount };
    } else {
      return { type: "Owes", amount: yourShare };
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-gray-500">
        <Loader2 className="animate-spin mr-2" /> Loading expenses...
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
        <h2 className="text-2xl font-bold text-gray-800">Expenses</h2>
        <button
          onClick={onOpenAddExpenseModal}
          className="flex items-center px-4 py-2 text-white bg-purple-600 rounded-full transition-colors hover:bg-purple-700"
        >
          <PlusCircle size={20} className="mr-2" />
          Add Expense
        </button>
      </div>

      <div className="space-y-4 h-[calc(100vh-230px)] overflow-y-auto ">
        {expenses.length === 0 ? (
          <p className="text-gray-500 text-center">
            No expenses have been added to this group yet.
          </p>
        ) : (
          expenses.map((expense) => {
            const balance = getBalance(expense);
            return (
              <button
                key={expense._id}
                onClick={() => handleItemClick(expense)}
                className="w-full text-left"
              >
                <div className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs text-gray-500">
                        {new Date(expense.createdAt).toLocaleDateString()}
                      </p>
                      <h4 className="text-lg font-semibold text-gray-800">
                        {expense.title}
                      </h4>

                      <p className="text-sm text-gray-600">
                        Paid by: {expense.paidBy.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-800">
                        ${expense.amount.toFixed(2)}
                      </p>
                      <p
                        className={`text-sm font-semibold ${
                          balance.type === "Lent"
                            ? "text-green-500"
                            : "text-red-500"
                        }`}
                      >
                        {balance.type === "Lent"
                          ? `You lent $${balance.amount.toFixed(2)}`
                          : `You owe $${balance.amount.toFixed(2)}`}
                      </p>
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      <ExpenseDetailsModal
        isOpen={isDetailsModalOpen}
        onRequestClose={() => setIsDetailsModalOpen(false)}
        expense={selectedExpense}
        groupMembers={groupMembers}
      />
    </div>
  );
};

export default ExpensesList;
