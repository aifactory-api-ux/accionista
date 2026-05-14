import { useState, useRef } from "react";

export const useCollapse = (initialState: boolean = false) => {
  const [collapsed, setCollapsed] = useState(initialState);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggle = () => {
    setCollapsed(!collapsed);
  };

  return {
    collapsed,
    toggle,
    containerRef,
  };
};
