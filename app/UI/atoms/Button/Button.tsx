// biome-ignore lint/style/useImportType: <explanation>
import React, { useEffect, useState, type ReactNode } from "react";
import Skeleton from "react-loading-skeleton";

interface Props {
  id?: string;
  label?: string;
  border?: boolean;
  rounded?: "sm" | "md" | "lg" | "xl" | "full";
  href?: string | URL;
  classes?: string;
  children?: ReactNode;
  style?: React.CSSProperties;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  target?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  isLoading?: boolean;
  skeleton?: boolean;
}

const Button: React.FC<Props> = ({
  id,
  label,
  border,
  rounded,
  href,
  classes,
  children,
  style,
  target,
  disabled,
  type = "button",
  isLoading,
  skeleton,
  onClick,
}: Props) => {
  const [loadingSkeleton, setLoadingSkeleton] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  const disabledClass = disabled ? "opacity-50 !cursor-not-allowed" : "";

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (type === "submit") {
      return;
    }
    event.preventDefault();
    onClick?.(event);
    if (href) {
      if (target) {
        window.open(href, target);
        return;
      }

      window.location.replace(href);
    }
  };

  useEffect(() => {
    if (isMounted) {
      setLoadingSkeleton(!!skeleton);
    } else {
      setIsMounted(true);
    }
  }, [isMounted, skeleton]);

  if (loadingSkeleton) {
    return (
      <div className={`${classes} w-full mb-[4px]`}>
        <Skeleton width="100%" height={52} borderRadius={8} />
      </div>
    );
  }

  return (
    <button
      id={id}
      type={type}
      className={`
        ${border ? "border-2" : ""}
        flex
        items-center
        ${rounded ? `rounded-${rounded}` : ""}
        ${
          rounded === "full"
            ? "p-4 justify-center"
            : "py-2 px-4 gap-2 justify-around"
        }
        transition-all
        duration-300
        ${classes ? classes : ""}
        ${disabledClass ? disabledClass : ""}
         
      `}
      onClick={handleClick}
      style={style}
      disabled={disabled}
    >
      {isLoading ? (
        <div className=" flex justify-center">
          <div className="loader-spinner"></div>
        </div>
      ) : (
        label ?? children
      )}
    </button>
  );
};

export default Button;
