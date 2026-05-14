import { IconCircleX } from "@tabler/icons-react";
import Button from "~/UI/atoms/Button/Button";

export const ModalShowError = ({
  isOpen,
  onClose,
  message,
  title,
}: {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  title?: string;
}) => {
  return (
    <div
      className={`${
        isOpen
          ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
          : "hidden"
      } flex justify-center items-center`}
    >
      <div className="bg-white rounded-2xl p-6 lg:w-[384px] w-full relative">
        <IconCircleX
          className="text-t-primary absolute right-[12px] top-[12px] cursor-pointer"
          size={24}
          onClick={() => onClose()}
        />

        <h1 className="text-t-primary text-2xl text-center font-bold mt-4">
          {title || "Ha ocurrido un error"}
        </h1>
        <p className="text-center mt-2 text-[#374151] text-[18px]">{message}</p>
        <Button
          type="button"
          rounded="xl"
          border
          onClick={() => onClose()}
          classes="h-[42px] max-w-[101px] m-auto mt-4 bg-s-primary text-white w-full rounded-2xl cursor-pointer"
        >
          Aceptar
        </Button>
      </div>
    </div>
  );
};
