const Divider = ({ className }: { className?: string }) => {
  return <div className={`${className} ${className?.includes("h-") ? "" : "h-[1px]"} border-[1px] `} />;
};

export default Divider;
