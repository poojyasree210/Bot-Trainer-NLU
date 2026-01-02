import React from "react";
import { useNavigate } from "react-router-dom";

interface Props {
  label?: string;
}

const BackButton: React.FC<Props> = ({ label = "Back" }) => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(-1)}
      className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium transition"
    >
      {label}
    </button>
  );
};

export default BackButton;
