import { IconInfoCircle } from "@tabler/icons-react";
import { FC, useEffect, useState } from "react";
import Button from "~/UI/atoms/Button/Button";

type ModalSessionExpiredProps = {
  isOpen: boolean;
  onLogout: () => void;
  onRefresh: () => void;
};

export const ModalSessionExpired: FC<ModalSessionExpiredProps> = ({
  isOpen,
  onLogout,
  onRefresh,
}: ModalSessionExpiredProps) => {
  const [counter, setCounter] = useState(25);

  const countdown = () => {
    if (counter > 0) {
      return setTimeout(() => {
        setCounter(counter - 1);
      }, 1000);
    }
  };

  const onFinishCountdown = () => {
    if (counter === 0) {
      onLogout();
    }
  };

  useEffect(() => {
    let countDownId: NodeJS.Timeout | undefined = undefined;
    if (isOpen) {
      countDownId = countdown();
      onFinishCountdown();
    }

    return () => {
      countDownId && clearTimeout(countDownId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [counter, isOpen]);

  return (
    <div
      className={`${
        isOpen
          ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
          : "hidden"
      } flex justify-center items-center`}
    >
      <div className="mx-[19px]  relative max-w-[500px] w-full h-full overflow-hidden max-h-[350px] lg:max-h-[300px] overflow-y-auto bg-white  rounded-2xl p-6 text-[#374151]">
        <div className="flex justify-center">
          <IconInfoCircle className="text-s-primary" size={58} />
        </div>
        <h1 className="text-2xl text-t-primary text-center font-[600] mt-6">
          Su sesión será finalizada
        </h1>
        <p className="text-t-secondary text-center text-xl mt-6">
          En {counter} segundos
        </p>
        <div className="flex flex-col md:flex-row  mt-6 gap-4">
          <Button
            onClick={onLogout}
            classes="h-[42px] bg-white border border-s-primary text-s-primary hover:bg-s-primary hover:text-white w-full rounded-2xl cursor-pointer"
          >
            Cerrar sesión
          </Button>
          <Button
            onClick={onRefresh}
            classes="h-[42px] bg-s-primary text-white w-full rounded-2xl cursor-pointer"
          >
            Reactivar
          </Button>
        </div>
      </div>
    </div>
  );
};
