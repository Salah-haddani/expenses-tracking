import React from "react";
import { ChevronRight } from "lucide-react";

const GroupListItem = ({ group, onSelectGroup }) => {
  return (
    <button
      onClick={() => onSelectGroup(group._id)}
      className="flex items-center justify-between w-full p-3 text-gray-700 bg-gray-50 rounded-xl transition-colors hover:bg-gray-200"
    >
      <div className="flex items-center">
        <div className="h-8 w-8 rounded-full bg-purple-200 flex items-center justify-center text-sm font-bold text-purple-600 mr-3">
          {group.name[0].toUpperCase()}
        </div>
        <span className="font-semibold">{group.name}</span>
      </div>
      <ChevronRight size={16} className="text-gray-400" />
    </button>
  );
};

export default GroupListItem;
