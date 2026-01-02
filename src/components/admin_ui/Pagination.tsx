import React from "react";

interface Props {
  page: number;
  total: number;
  onPageChange: (p: number) => void;
}

const Pagination: React.FC<Props> = ({ page, total, onPageChange }) => {
  const pages = [...Array(total).keys()].map((i) => i + 1);

  return (
    <div className="flex gap-2 mt-4">
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`px-3 py-1 rounded-md ${
            p === page
              ? "bg-blue-600 text-white"
              : "bg-gray-300 dark:bg-gray-700 dark:text-white"
          }`}
        >
          {p}
        </button>
      ))}
    </div>
  );
};

export default Pagination;
