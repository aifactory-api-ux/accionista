import { useState } from "react";

interface Props {
  label?: string;
  value: string | number;
  onChange: (value: string | number) => void;
}

const SimpleRadio = ({ label, value, onChange }: Props) => {
  const [isChecked, setIsChecked] = useState(false);

  const handleCheckboxChange = () => {
    setIsChecked(!isChecked);
    onChange(value);
  };

  return (
    <label className="flex items-center cursor-pointer select-none text-dark dark:text-white w-full">
      <div className="relative">
        <input
          type="checkbox"
          checked={isChecked}
          onChange={handleCheckboxChange}
          className="sr-only"
        />
        <div
          className={`box flex h-5 w-5 rounded-full items-center justify-center border border-stroke border-[#D1D5DB] ${
            isChecked ? "bg-[#1E429F]" : ""
          }`}
        >
          <span className={`${isChecked ? "opacity-100" : "opacity-0"}`}>
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </span>
        </div>
      </div>
      {label && (
        <span className="ml-3 text-sm font-medium text-dark dark:text-white">
          {label}
        </span>
      )}
    </label>
  );
};

export default SimpleRadio;
