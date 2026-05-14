import { IconCircleX, IconLock } from "@tabler/icons-react";
import Button from "~/UI/atoms/Button/Button";
import { Portal } from "~/UI/atoms/Portal/Portal";

type ModalChangePasswordProps = {
  isOpen: boolean;
  onChangePassword: () => void;
  onClose?: () => void;
  isApoderado?: boolean;
};

export const ModalChangePassword = ({
  isOpen,
  onChangePassword,
  onClose,
  isApoderado,
}: ModalChangePasswordProps) => {
  if (!isOpen) return null;

  return (
    <Portal>
      <div className="fixed inset-0 bg-[rgba(0,0,0,0.5)] z-[9999] flex justify-center items-center p-4">
        <div className="relative max-w-[870px] w-full max-h-[90vh] overflow-y-auto bg-white border border-[#134A80] rounded-2xl p-6 text-[#374151] shadow-2xl">
          <img
            className="w-[270px] min-w-[270px] m-auto min-h-[78px] h-[78px]"
            src="/logo-black.svg"
            alt="logo"
          />

          {onClose && (
            <IconCircleX
              className="text-t-primary absolute right-[12px] top-[12px] cursor-pointer"
              size={24}
              onClick={() => onClose()}
            />
          )}

          <h1 className="font-bold text-t-primary text-xl text-center mt-6 mb-4">
            <IconLock className="inline mb-1 mr-2 text-s-primary" size={38} />
            Acción requerida: Cambio de contraseña
          </h1>

          <p className="text-t-primary">
            <span>Estimado {isApoderado ? "apoderado" : "accionista"}:</span>
            <br />
            <br />
            <span>
              Debido a que su contraseña no cumple con nuestra política de
              seguridad, es necesario que la actualice. Por favor, presione el
              botón <strong>&quot;Cambiar contraseña&quot;</strong> para
              comenzar a utilizar nuestra nueva plataforma.
            </span>
            <br />
          </p>
          <Button
            type="button"
            rounded="xl"
            border
            classes={`h-[52px] bg-s-primary md:max-w-[196px] cursor-pointer m-auto mt-6 block`}
            onClick={onChangePassword}
          >
            <div className="flex gap-2 text-white">
              <p className="font-bold">Cambiar contraseña</p>
            </div>
          </Button>
        </div>
      </div>
    </Portal>
  );
};
