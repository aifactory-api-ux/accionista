import React from "react";

export const CustomToast = ({
  title,
  message,
}: {
  title: string;
  message: string;
}) => {
  return (
    <div>
      <h1 className="text-xl font-bold">{title}</h1>
      <p>{message}</p>
    </div>
  );
};
