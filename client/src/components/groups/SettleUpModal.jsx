import React, { useState, useEffect } from "react";
import axios from "axios";
import { X, Check } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext.jsx";

const API_BASE_URL = "http://localhost:5000/api/expenses";

const SettleUpModal = ({
  isOpen,
  onRequestClose,
  balances,
  group,
  onSettleUpSuccess,
}) => {
  const { token, user } = useAuth();
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  const membersToSettle = balances.filter((b) => b.type === "Owes");

  useEffect(() => {
    if (isOpen) {
      setSelectedMemberId("");
      setAmount("");
      setError("");
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMemberId || !amount) {
      setError("Please select a member and enter an amount.");
      return;
    }

    const memberToSettle = membersToSettle.find(
      (m) => m.memberId === selectedMemberId
    );
    const enteredAmount = parseFloat(amount);
    const owedAmount = memberToSettle.amount;
    //if (parseFloat(amount) > memberToSettle.amount) {
    if (enteredAmount > owedAmount + 0.001) {
      setError("Amount cannot be greater than what you owe.");
      return;
    }

    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      };

      const balancesBefore = {};
      balances.forEach((b) => {
        balancesBefore[b.memberId] = b.amount;
      });

      await axios.post(
        `${API_BASE_URL}/settle`,
        {
          group: group._id,
          payer: user._id,
          receiver: memberToSettle.memberId,
          amount: parseFloat(amount),
          balancesBefore,
        },
        config
      );

      onSettleUpSuccess();
    } catch (err) {
      console.error("Failed to settle up:", err);
      setError("Failed to settle up. Please try again.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg transform transition-transform duration-300 scale-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Settle Up</h2>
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-700">
              Select Member to Pay
            </label>
            <select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="w-full mt-1 px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            >
              <option value="">-- Select Member --</option>
              {membersToSettle.map((member) => (
                <option key={member.memberId} value={member.memberId}>
                  {member.name} (You owe ${member.amount.toFixed(2)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">
              Amount
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full mt-1 px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="0.00"
              step="0.01"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl font-bold text-white bg-purple-600 shadow-md transition-all duration-300 hover:bg-purple-700"
          >
            Settle Up
          </button>
        </form>
      </div>
    </div>
  );
};

export default SettleUpModal;
