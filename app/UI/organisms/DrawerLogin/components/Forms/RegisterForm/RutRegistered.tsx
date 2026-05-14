import { FC } from "react";

type RutRegisteredProps = {
  onClickAgent?: () => void;
  onClickShareholder?: () => void;
};

export const RutRegistered: FC<RutRegisteredProps> = ({
  onClickAgent,
  onClickShareholder,
}) => {
  return (
    <div>
      <p className="text-t-primary font-semibold text?">
        El RUT indicado posee apoderado(s) registrados en SerCor.
      </p>
      <p className="text-t-primary">
        En caso de ser apoderado favor solicite su clave como apoderado{" "}
        <button
          onClick={onClickAgent}
          className="underline  text-s-primary font-semibold inline"
        >
          aquí
        </button>
      </p>
      <p className="text-t-primary ">
        Si desea solicitar clave de accionista, presione{" "}
        <button
          className="underline cursor-pointer text-s-primary font-semibold"
          onClick={onClickShareholder}
        >
          aquí
        </button>
      </p>
    </div>
  );
};
