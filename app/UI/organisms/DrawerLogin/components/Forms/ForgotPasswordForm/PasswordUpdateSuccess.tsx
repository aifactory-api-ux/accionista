import React, { FC } from "react";
import Button from "~/UI/atoms/Button/Button";

type PasswordUpdateSuccessProps = {
  onSuccess: () => void;
};

export const PasswordUpdateSuccess: FC<PasswordUpdateSuccessProps> = ({
  onSuccess,
}) => {
  return (
    <div>
      <div className="text-[38px] font-bold text-center">
        ¡Su contraseña ha sido cambiada con éxito!
      </div>
      <Button
        type="button"
        classes="h-[48px] text-s-primary w-full hover:bg-s-primary hover:text-white mt-[24px] cursor-pointer"
        border
        rounded="xl"
        onClick={onSuccess}
      >
        Iniciar sesión
      </Button>
    </div>
  );
};
