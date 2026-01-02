import React from "react";
import { Search } from "lucide-react";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

const SearchBar: React.FC<Props> = ({ value, onChange }) => {
  return (
    <div className="flex items-center bg-gray-200 dark:bg-gray-800 px-3 py-2 rounded-lg w-full max-w-md">
      <Search size={18} className="text-gray-500" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search..."
        className="bg-transparent w-full outline-none ml-2 dark:text-gray-200"
      />
    </div>
  );
};

export default SearchBar;
