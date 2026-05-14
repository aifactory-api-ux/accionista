import { useMemo } from "react";
import { IconCheckCircle } from "~/UI/atoms/Icons";

type InfoBoxProps = {
  title: string;
  message: string | JSX.Element;
  type?: "error" | "success" | "info" | "warning";
  className?: string;
};

export const InfoBox = ({
  title,
  message,
  type = "error",
  className,
}: InfoBoxProps) => {
  const infoBoxProperty = useMemo(() => {
    if (type === "error") {
      return {
        bgColor: "#FDE8E8",
        textColor: "#C81E1E",
        icon: <IconCheckCircle />,
      };
    } else if (type === "info") {
      return {
        bgColor: "#E1EFFE",
        textColor: "#1A56DB",
        icon: <IconCheckCircle />,
      };
    } else if (type === "warning") {
      return {
        bgColor: "#FEF3C7",
        textColor: "#92400E",
        icon: <IconCheckCircle />,
      };
    } else {
      return {
        bgColor: "#DEF7EC",
        textColor: "#046C4E",
        icon: <IconCheckCircle />,
      };
    }
  }, [type]);

  return (
    <div
      style={{
        backgroundColor: infoBoxProperty.bgColor,
        color: infoBoxProperty.textColor,
      }}
      className={`p-[16px] items-center rounded-lg ${className}`}
    >
      <div className="flex items-center">
        <IconCheckCircle className="mr-[8px] min-w-[14px]" />
        <span className="font-bold text-lg">{title}</span>
      </div>
      <p className="text-sm lg:text-base ">{message}</p>
    </div>
  );
};
