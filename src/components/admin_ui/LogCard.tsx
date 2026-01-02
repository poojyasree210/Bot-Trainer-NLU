import React from "react";

interface LogCardProps {
  action: string;
  user?: string;
  workspace?: string;
  timestamp: string;
}

const LogCard: React.FC<LogCardProps> = ({ action, user, workspace, timestamp }) => {
  return (
    <div className="border rounded-lg p-3 shadow hover:shadow-md transition flex justify-between items-center">
      <div>
        <p className="text-gray-700 font-medium">{action}</p>
        <p className="text-gray-500 text-sm">
          {user && `User: ${user}`} {workspace && ` | Workspace: ${workspace}`}
        </p>
      </div>
      <p className="text-gray-400 text-xs">{new Date(timestamp).toLocaleString()}</p>
    </div>
  );
};

export default LogCard;
