import type React from "react";

interface Props {
  id?: string;
  border?: boolean;
  rounded?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full";
  href?: string | URL;
  classes: string;
  children: React.ReactNode[];
}

const CardButton: React.FC<React.PropsWithChildren<Props>> = ({
  id,
  border,
  rounded,
  href,
  classes,
  children
}) => {
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (href) {
      window.open(href, "_blank");
    }
  };

  if (!children) return null;

  return (
    <button
      type="button"
      id={id}
      className={`
        ${border ? "border-2" : ""}
        flex
        items-center
        justify-between
        h-32
        w-64
        p-6
        ${rounded ? `rounded-${rounded-sm}` : ""}
        ${classes}
        hover:scale-105
        cursor-pointer
        transition-all
        duration-300
      `}
      onClick={handleClick}
    >
      <div className="w-[15%] flex items-center justify-center">{children[0]}</div>
      <div className="w-[85%] h-full  flex flex-col items-start justify-evenly">
        {children[1]}
        {children[2]}
      </div>
    </button>
  );
};

export default CardButton;
