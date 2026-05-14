// biome-ignore lint/style/useImportType: <explanation>
import React, {
  useCallback,
  useEffect,
  useRef,
  type PropsWithChildren,
} from "react";

interface Props {
  isOpen: boolean;
  onClose?: () => void;
}

const Drawer: React.FC<PropsWithChildren<Props>> = ({
  isOpen,
  onClose,
  children,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback(
    (event: MouseEvent) => {
      if (
        drawerRef.current &&
        event.target instanceof Node &&
        !drawerRef.current.contains(event.target) &&
        onClose
      ) {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside]);

  return (
    <div
      className={
        isOpen
          ? "bg-gray-900/50 fixed inset-0 z-10 flex items-center justify-end"
          : ""
      }
    >
      <div
        ref={drawerRef}
        className={`fixed top-0 right-0 max-w-[500px] w-full h-full bg-white shadow-lg transform z-20  overflow-auto scrollbar-thin ${
          isOpen ? "translate-x-0" : "translate-x-full"
        } transition-transform duration-500 ease-in-out rounded-tl-xl rounded-bl-xl `}
      >
        {children}
      </div>
    </div>
  );
};

export default Drawer;
