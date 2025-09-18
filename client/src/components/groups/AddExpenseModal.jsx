import React, { useState, useEffect } from "react";
import {
  X,
  DollarSign,
  Calendar,
  Edit,
  Users,
  ChevronDown,
  Check,
  Circle,
  Divide,
} from "lucide-react";

const AddExpenseModal = ({
  isOpen,
  onRequestClose,
  groupMembers,
  onAddExpense,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [paidBy, setPaidBy] = useState("");
  const [splitType, setSplitType] = useState("equally");
  const [individualAmounts, setIndividualAmounts] = useState({});
  const [error, setError] = useState("");
  const [showPaidByDropdown, setShowPaidByDropdown] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle("");
      setDescription("");
      setAmount("");
      setDate(new Date().toISOString().substring(0, 10));
      setPaidBy("");
      setSplitType("equally");
      setIndividualAmounts({});
      setError("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (groupMembers && groupMembers.length > 0 && !paidBy) {
      // Default to the first member in the list, which should be the current user
      setPaidBy(groupMembers[0]._id);
    }
  }, [groupMembers, paidBy]);

  const handleSplitTypeChange = (type) => {
    setSplitType(type);
    if (type === "unequally" && amount) {
      const defaultAmount = (amount / groupMembers.length).toFixed(2);
      const initialAmounts = {};
      groupMembers.forEach((member) => {
        initialAmounts[member._id] = defaultAmount;
      });
      setIndividualAmounts(initialAmounts);
    }
  };

  const handleIndividualAmountChange = (memberId, value) => {
    setIndividualAmounts({
      ...individualAmounts,
      [memberId]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !amount || !paidBy) {
      setError("Title, Amount, and Payer are required.");
      return;
    }

    let splits = {};
    if (splitType === "equally") {
      const perMember = (amount / groupMembers.length).toFixed(2);
      groupMembers.forEach((member) => {
        splits[member._id] = perMember;
      });
    } else {
      const totalEntered = Object.values(individualAmounts).reduce(
        (sum, val) => sum + parseFloat(val || 0),
        0
      );
      if (Math.abs(totalEntered - parseFloat(amount)) > 0.01) {
        setError("Unequal split amounts must sum up to the total amount.");
        return;
      }
      splits = individualAmounts;
    }

    const newExpense = {
      title,
      description,
      amount: parseFloat(amount),
      date,
      paidBy,
      splits,
    };

    onAddExpense(newExpense);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg transform transition-transform duration-300 scale-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Add New Expense</h2>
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

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
          </div>
          <div className="relative">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
          </div>
          <div className="relative">
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div className="relative">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="relative">
            <label className="text-sm font-semibold text-gray-700">
              Paid by:
            </label>
            <div className="relative mt-1">
              <button
                type="button"
                onClick={() => setShowPaidByDropdown(!showPaidByDropdown)}
                className="w-full flex justify-between items-center px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {groupMembers?.find((m) => m._id === paidBy)?.name ||
                  "Select Payer"}
                <ChevronDown size={20} className="text-gray-500" />
              </button>
              {showPaidByDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-40 overflow-y-auto">
                  {groupMembers.map((member) => (
                    <div
                      key={member._id}
                      className="px-4 py-2 cursor-pointer hover:bg-gray-100"
                      onClick={() => {
                        setPaidBy(member._id);
                        setShowPaidByDropdown(false);
                      }}
                    >
                      {member.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700">
              Split:
            </label>
            <div className="flex mt-2 space-x-2">
              <button
                type="button"
                onClick={() => handleSplitTypeChange("equally")}
                className={`flex-1 flex items-center justify-center p-3 rounded-xl border transition-colors ${
                  splitType === "equally"
                    ? "bg-purple-100 border-purple-500 text-purple-700"
                    : "bg-gray-50 border-gray-300 text-gray-700"
                }`}
              >
                <Check size={16} className="mr-2" /> Equally
              </button>
              <button
                type="button"
                onClick={() => handleSplitTypeChange("unequally")}
                className={`flex-1 flex items-center justify-center p-3 rounded-xl border transition-colors ${
                  splitType === "unequally"
                    ? "bg-purple-100 border-purple-500 text-purple-700"
                    : "bg-gray-50 border-gray-300 text-gray-700"
                }`}
              >
                <Divide size={16} className="mr-2" /> Unequally
              </button>
            </div>
            {splitType === "unequally" && (
              <div className="mt-4 space-y-2">
                {groupMembers.map((member) => (
                  <div key={member._id} className="flex items-center space-x-2">
                    <span className="flex-1 text-gray-700">{member.name}</span>
                    <input
                      type="number"
                      value={individualAmounts[member._id] || ""}
                      onChange={(e) =>
                        handleIndividualAmountChange(member._id, e.target.value)
                      }
                      className="w-24 px-2 py-1 rounded-lg border border-gray-300"
                      placeholder="Amount"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl font-bold text-white bg-purple-600 shadow-md transition-all duration-300 hover:bg-purple-700"
          >
            Add Expense
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddExpenseModal;
