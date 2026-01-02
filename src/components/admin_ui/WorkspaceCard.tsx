import React from "react";

interface Props {
  workspace: any;
  onDelete?: () => void;
  onDownload?: () => void;
}

const WorkspaceCard: React.FC<Props> = ({ workspace, onDelete, onDownload }) => {
  return (
    <div className="border p-4 rounded-md shadow-sm hover:shadow-md transition bg-white space-y-2">
      <h2 className="text-lg font-semibold">{workspace.name || workspace.id}</h2>
      <p>Has Dataset: {workspace.has_dataset ? "Yes" : "No"}</p>
      <p>Has Model: {workspace.has_model ? "Yes" : "No"}</p>
      <div className="flex space-x-2 mt-2">
        {onDownload && (
          <button
            onClick={onDownload}
            className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
          >
            Download Model
          </button>
        )}
        {onDelete && (
          <button
            onClick={onDelete}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default WorkspaceCard;
