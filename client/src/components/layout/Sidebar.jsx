import React from "react";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { PlusCircle, LogOut, Loader2, Frown } from "lucide-react";
import GroupListItem from "../groups/GroupListItem.jsx";

const Sidebar = ({ onOpenModal, groups, loading, error, onSelectGroup }) => {
  const { user, logout } = useAuth();
  const userName = user?.name || "User";

  return (
    <div className="flex flex-col h-screen bg-white shadow-xl w-64 p-6 rounded-r-3xl">
      <div className="flex items-center space-x-4 pb-6 border-b border-gray-200">
        <div className="flex-shrink-0">
          <div className="h-12 w-12 rounded-full bg-purple-200 flex items-center justify-center text-xl font-bold text-purple-600">
            {userName[0].toUpperCase()}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-lg font-bold text-gray-800 truncate">{userName}</p>
          {/*<p className="text-sm text-gray-500 truncate">{user?.email}</p>*/}
          <p className="text-sm text-gray-500 truncate">ID: {user?.uniqueId}</p>
        </div>
      </div>

      <div className="flex-grow mt-6 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
          Your Groups
        </p>
        <div className="space-y-2">
          <button
            onClick={onOpenModal}
            className="w-full flex items-center justify-start p-3 text-purple-600 bg-purple-100 rounded-xl transition-colors hover:bg-purple-200"
          >
            <PlusCircle size={20} className="mr-2" />
            Create New Group
          </button>

          {loading && (
            <div className="flex items-center justify-center py-4 text-gray-500">
              <Loader2 className="animate-spin mr-2" /> Loading...
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center py-4 text-red-500 text-sm">
              <Frown size={20} className="mr-2" /> {error}
            </div>
          )}

          {!loading && !error && groups.length > 0
            ? groups.map((group) => (
                <GroupListItem
                  key={group._id}
                  group={group}
                  onSelectGroup={onSelectGroup}
                />
              ))
            : !loading &&
              !error && (
                <p className="text-sm text-gray-500 text-center py-4">
                  No groups found.
                </p>
              )}
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-gray-200">
        <button
          onClick={logout}
          className="w-full flex items-center justify-start p-3 text-gray-600 bg-gray-100 rounded-xl transition-colors hover:bg-gray-200"
        >
          <LogOut size={20} className="mr-2" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
