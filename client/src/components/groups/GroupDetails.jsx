import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext.jsx";
import {
  Users,
  Loader2,
  Frown,
  DollarSign,
  ArrowLeft,
  ArrowRight,
  Trash2,
} from "lucide-react";
import SettleUpModal from "./SettleUpModal.jsx";

const API_BASE_URL = "http://localhost:5000/api/groups";
const EXPENSE_API_BASE_URL = "http://localhost:5000/api/expenses";

// A component for the Group Overview view
const GroupOverview = ({
  group,
  balances,
  onViewMembers,
  onViewBalanceDetails,
}) => {
  const totalOwed = balances.reduce(
    (sum, b) => (b.type === "Owes" ? sum + b.amount : sum),
    0
  );
  const totalLent = balances.reduce(
    (sum, b) => (b.type === "Lent" ? sum + b.amount : sum),
    0
  );

  return (
    <>
      <div className="flex items-center justify-between pb-4 border-b border-gray-200 ">
        <h2 className="text-3xl font-bold text-gray-800">{group?.name}</h2>
        <button
          onClick={onViewMembers}
          className="flex items-center text-gray-500 hover:text-purple-600 transition-colors"
        >
          <Users size={20} className="mr-1" />
          <span className="text-lg">{group?.members.length} members</span>
          <ArrowRight size={16} className="ml-2" />
        </button>
      </div>
      <p className="mt-4 text-gray-600">{group?.description}</p>

      <div className="mt-6 p-6 bg-gray-50 rounded-2xl">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          Balance Summary
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <p className="text-sm font-medium text-gray-500">Total you owe</p>
            <p className="text-2xl font-bold text-red-600">
              ${totalOwed.toFixed(2)}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <p className="text-sm font-medium text-gray-500">Total you lent</p>
            <p className="text-2xl font-bold text-green-600">
              ${totalLent.toFixed(2)}
            </p>
          </div>
        </div>
        <button
          onClick={onViewBalanceDetails}
          className="w-full mt-4 py-3 font-semibold text-purple-600 bg-purple-100 rounded-xl transition-colors hover:bg-purple-200"
        >
          View Details
        </button>
      </div>
    </>
  );
};

// A component for the Members View
const MembersView = ({ members, onBack }) => (
  <>
    <div className="flex items-center pb-4 border-b border-gray-200 mb-6">
      <button
        onClick={onBack}
        className="text-gray-500 hover:text-gray-800 transition-colors mr-4"
      >
        <ArrowLeft size={24} />
      </button>
      <h2 className="text-2xl font-bold text-gray-800">Group Members</h2>
    </div>
    <ul className="space-y-3 ">
      {members.map((member) => (
        <li
          key={member._id}
          className="flex items-center bg-gray-50 p-3 rounded-lg shadow-sm"
        >
          <div className="h-10 w-10 rounded-full bg-purple-200 flex items-center justify-center text-lg font-bold text-purple-600 mr-4">
            {member.name[0].toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="text-md font-medium text-gray-800">{member.name}</p>
            <p className="text-sm text-gray-500 truncate">{member.email}</p>
          </div>
        </li>
      ))}
    </ul>
  </>
);

// A component for the full Balance Details View
const BalanceDetailsView = ({
  balances,
  onBack,
  onOpenSettleUpModal,
  onViewHistory,
}) => {
  const totalOwed = balances.reduce(
    (sum, b) => (b.type === "Owes" ? sum + b.amount : sum),
    0
  );
  const totalLent = balances.reduce(
    (sum, b) => (b.type === "Lent" ? sum + b.amount : sum),
    0
  );

  const getBalanceColor = (balance) => {
    if (balance.type === "Lent") return "text-green-600";
    if (balance.type === "Owes") return "text-red-600";
    return "text-gray-500";
  };

  return (
    <>
      <div className="flex items-center pb-4 border-b border-gray-200 mb-6">
        <button
          onClick={onBack}
          className="text-gray-500 hover:text-gray-800 transition-colors mr-4"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-gray-800">Balance Details</h2>
      </div>

      <div className="p-6 bg-gray-50 rounded-2xl mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <p className="text-sm font-medium text-gray-500">Total you owe</p>
            <p className="text-2xl font-bold text-red-600">
              ${totalOwed.toFixed(2)}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <p className="text-sm font-medium text-gray-500">Total you lent</p>
            <p className="text-2xl font-bold text-green-600">
              ${totalLent.toFixed(2)}
            </p>
          </div>
        </div>
        <div className="mt-4 flex space-x-2">
          <button
            onClick={onOpenSettleUpModal}
            className="flex-1 flex items-center justify-center px-4 py-3 text-white bg-purple-600 rounded-xl transition-colors hover:bg-purple-700"
          >
            <DollarSign size={16} className="mr-2" />
            Settle Up
          </button>
          <button
            onClick={onViewHistory}
            className="flex-1 py-3 font-semibold text-gray-600 bg-gray-100 rounded-xl transition-colors hover:bg-gray-200"
          >
            Settlement History
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {balances.map((balance, index) => (
          <div
            key={index}
            className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm"
          >
            <span className="font-medium text-gray-800">{balance.name}</span>
            <span className={`font-bold ${getBalanceColor(balance)}`}>
              {balance.type === "Lent"
                ? `Owes you $${balance.amount.toFixed(2)}`
                : `You owe $${balance.amount.toFixed(2)}`}
            </span>
          </div>
        ))}
      </div>
    </>
  );
};

// A component for the Settlement History View
const SettlementHistoryView = ({ history, onBack, user }) => (
  <>
    <div className="flex items-center pb-4 border-b border-gray-200 mb-6">
      <button
        onClick={onBack}
        className="text-gray-500 hover:text-gray-800 transition-colors mr-4"
      >
        <ArrowLeft size={24} />
      </button>
      <h2 className="text-2xl font-bold text-gray-800">Settlement History</h2>
    </div>
    <div className="space-y-3 h-[calc(100vh-230px)] overflow-y-auto">
      {history.length === 0 ? (
        <p className="text-gray-500 text-center py-4">
          No settlements have been recorded for this group.
        </p>
      ) : (
        history.map((settlement) => {
          // ADDED curly braces and a return statement
          const isPayer = settlement.payer._id === user._id;
          const otherMember = isPayer ? settlement.receiver : settlement.payer;

          const balanceBefore = settlement.balancesBefore[otherMember._id] || 0;
          const balanceAfter = isPayer
            ? balanceBefore - settlement.amount
            : balanceBefore + settlement.amount;

          return (
            <div
              key={settlement._id}
              className="p-3 bg-white rounded-lg shadow-sm"
            >
              <p className="text-sm text-gray-600">
                <span className="font-semibold text-gray-800">
                  {settlement.payer.name}
                </span>{" "}
                paid{" "}
                <span className="font-semibold text-gray-800">
                  {settlement.receiver.name}
                </span>{" "}
                <span className="font-bold text-purple-600">
                  ${settlement.amount.toFixed(2)}
                </span>
              </p>
              <div className="text-xs text-gray-500 mt-2">
                <p>
                  Before:{" "}
                  <span className="font-semibold">
                    ${balanceBefore.toFixed(2)}
                  </span>
                </p>
                <p>
                  After:{" "}
                  <span className="font-semibold">
                    ${balanceAfter.toFixed(2)}
                  </span>
                </p>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(settlement.createdAt).toLocaleDateString()}
              </p>
            </div>
          );
        })
      )}
    </div>
  </>
);

const GroupDetails = ({ groupId, refreshTrigger }) => {
  const { token, user } = useAuth();
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [balances, setBalances] = useState(null);
  const [isSettleUpModalOpen, setIsSettleUpModalOpen] = useState(false);
  // New state to manage the active view
  const [activeView, setActiveView] = useState("overview");

  const fetchGroupData = async () => {
    if (!groupId) return;
    setLoading(true);
    setError("");
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      };
      const [groupRes, expensesRes, settlementsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/${groupId}`, config),
        axios.get(`${EXPENSE_API_BASE_URL}/group/${groupId}`, config),
        axios.get(`${EXPENSE_API_BASE_URL}/settlements/${groupId}`, config),
      ]);
      setGroup(groupRes.data);
      setExpenses(expensesRes.data);
      setSettlements(settlementsRes.data);
    } catch (err) {
      setError("Failed to load group details.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroupData();
    // Reset view to overview whenever a new group is selected
    setActiveView("overview");
  }, [groupId, token, refreshTrigger]);

  useEffect(() => {
    if (group && expenses && user && settlements) {
      const balanceMap = {};
      group.members.forEach((member) => {
        if (member._id !== user._id) {
          balanceMap[member._id] = {
            amount: 0,
            name: member.name,
            memberId: member._id,
          };
        }
      });

      expenses.forEach((expense) => {
        const paidBy = expense.paidBy._id;
        const splits = expense.splits;

        group.members.forEach((member) => {
          const memberId = member._id;
          const memberShare = parseFloat(splits[memberId]) || 0;

          if (memberId !== paidBy) {
            if (memberId === user._id) {
              balanceMap[paidBy].amount -= memberShare;
            } else if (paidBy === user._id) {
              balanceMap[memberId].amount += memberShare;
            }
          }
        });
      });

      settlements.forEach((settlement) => {
        if (settlement.payer._id === user._id) {
          balanceMap[settlement.receiver._id].amount += settlement.amount;
        } else if (settlement.receiver._id === user._id) {
          balanceMap[settlement.payer._id].amount -= settlement.amount;
        }
      });

      const calculatedBalances = Object.keys(balanceMap).map((memberId) => {
        const balance = balanceMap[memberId].amount;
        return {
          name: balanceMap[memberId].name,
          amount: Math.abs(balance),
          type: balance >= 0 ? "Lent" : "Owes",
          memberId: balanceMap[memberId].memberId,
        };
      });
      setBalances(calculatedBalances.filter((b) => b.amount > 0));
    }
  }, [group, expenses, user, settlements]);

  if (!groupId) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-gray-400">
        <p>Select a group from the sidebar to view its details.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-gray-500">
        <Loader2 className="animate-spin mr-2" /> Loading group details...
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

  const renderContent = () => {
    switch (activeView) {
      case "overview":
        return (
          balances && (
            <GroupOverview
              group={group}
              balances={balances}
              onViewMembers={() => setActiveView("members")}
              onViewBalanceDetails={() => setActiveView("balance")}
            />
          )
        );
      case "members":
        return (
          <MembersView
            members={group.members}
            onBack={() => setActiveView("overview")}
          />
        );
      case "balance":
        return (
          balances && (
            <BalanceDetailsView
              balances={balances}
              onBack={() => setActiveView("overview")}
              onOpenSettleUpModal={() => setIsSettleUpModalOpen(true)}
              onViewHistory={() => setActiveView("history")}
            />
          )
        );
      case "history":
        return (
          // ADDED user prop here
          <SettlementHistoryView
            history={settlements}
            onBack={() => setActiveView("balance")}
            user={user}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 p-8">
      <div className="bg-white rounded-2xl shadow-lg p-8 h-[calc(100vh-100px)] overflow-y-auto">
        {renderContent()}
      </div>

      {balances && (
        <SettleUpModal
          isOpen={isSettleUpModalOpen}
          onRequestClose={() => setIsSettleUpModalOpen(false)}
          balances={balances}
          group={group}
          //onSettleUpSuccess={fetchGroupData}
          onSettleUpSuccess={() => {
            setIsSettleUpModalOpen(false);
            fetchGroupData();
          }}
        />
      )}
    </div>
  );
};

export default GroupDetails;
