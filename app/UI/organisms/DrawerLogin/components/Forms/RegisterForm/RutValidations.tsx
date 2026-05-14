import { FC } from "react";
import Button from "~/UI/atoms/Button/Button";

type RutValidationsProps = {
  rutStates?: any;
  onClickBack?: () => void;
};

export const RutValidations: FC<RutValidationsProps> = ({
  rutStates,
  onClickBack,
}) => {
  const isNotExistRut = rutStates?.isConsulted && !rutStates?.isUserExist;

  const isNoHaveFolio =
    rutStates?.isConsulted &&
    rutStates?.isUserExist &&
    !rutStates?.HasUserFolio;
  const RutNotExist = (
    <>
      <p className="text-t-primary font-semibold text?">
        El apoderado con el rut indicado no se encuentra en el registro de
        accionistas de SerCor.
      </p>
      <p className="text-t-primary font-semibold text?">
        Para mayor información, puede contactarnos al correo{" "}
        <a
          className="hover:underline text-s-primary font-bold"
          href="mailto:acciones@sercor.cl"
        >
          acciones@sercor.cl
        </a>
      </p>
    </>
  );

  const UserNotHaveFolio = (
    <>
      <p className="text-t-primary font-semibold text?">
        El RUT indicado no se encuentra en el registro de accionista de SerCor.
      </p>
      <p className="text-t-primary font-semibold text?">
        Para mayor información, puede contactarnos al correo{" "}
        <a
          className="hover:underline text-s-primary font-bold"
          href="mailto:acciones@sercor.cl"
        >
          acciones@sercor.cl
        </a>
      </p>
    </>
  );

  return (
    <div>
      {isNotExistRut ? RutNotExist : isNoHaveFolio ? UserNotHaveFolio : null}
      <div>
        <Button
          onClick={onClickBack}
          type="button"
          classes="h-[48px] text-s-primary w-full mb-4 hover:bg-s-primary hover:text-white mt-[24px] cursor-pointer"
          border
          rounded="xl"
        >
          Volver
        </Button>
      </div>
    </div>
  );
};
