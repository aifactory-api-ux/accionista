import { useState } from "react";
import "./styles.css";
const defaultOptions = [
  {
    value: "accionista",
    name: "Accionistas",
    tooltip: "En caso de ser persona natural ingrese aquí",
  },
  {
    value: "corredor",
    name: "Apoderado",
    tooltip:
      "En caso de actuar en representación de persona jurídica (Sociedades anónimas, limitadas u otras), sucesiones u otro mandato, presione aquí",
  },
  {
    value: "auditor",
    name: "Auditor",
    tooltip: "Acceso para auditores externos",
  },
];

type AuthTabsProps = {
  options?: {
    value: string;
    name: string;
    disabled?: boolean;
    tooltip?: string;
  }[];
  onClick?: (value: string) => void;
  currentTab?: string;
};

export const AuthTabs = ({
  options = defaultOptions,
  currentTab = "accionista",
  onClick,
}: AuthTabsProps) => {
  const [currentSelected, setCurrentSelected] = useState(currentTab);

  const handleClick = (value: string) => {
    setCurrentSelected(value);
    if (onClick) {
      onClick(value);
    }
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-3 items-center w-full rounded-[15px]">
        {options.map((option, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === options.length - 1;
          const isSelected = currentSelected === option.value;
          return (
            <button
              disabled={option.disabled}
              onClick={() => handleClick(option.value)}
              type="button"
              key={option.value}
              className={`p-[14px] text-center cursor-pointer bg-s-primary relative button-container ${
                isSelected
                  ? "bg-s-primary text-white"
                  : "bg-white text-t-secondary"
              } transition all duration-200 disabled:cursor-not-allowed1
              ${isFirst && "rounded-l-[12px]"}
              ${isLast && "rounded-r-[12px]"}
              
              `}
            >
              {option.tooltip && (
                <div
                  className={`tooltip-login max-w-[300px] ${
                    isLast ? "!left-[-60px]" : ""
                  }`}
                >
                  {option.tooltip}
                  <div className="arrow-shape-admin"></div>
                </div>
              )}
              <span className=" text-sm text-center ">{option.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
