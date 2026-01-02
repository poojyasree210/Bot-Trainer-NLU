import React from "react";

interface UserCardProps {
  id: string;
  name: string;
  email: string;
  onDelete?: (id: string) => void;
}

const UserCard: React.FC<UserCardProps> = ({ id, name, email, onDelete }) => {
  return (
    <div className="border rounded-lg p-4 flex justify-between items-center shadow hover:shadow-md transition">
      <div>
        <h3 className="text-lg font-semibold">{name}</h3>
        <p className="text-gray-500 text-sm">{email}</p>
      </div>
      {onDelete && (
        <button
          onClick={() => onDelete(id)}
          className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
        >
          Delete
        </button>
      )}
    </div>
  );
};

export default UserCard;
