import { useSearchParams } from "@remix-run/react";
import { FC, useEffect } from "react";
import { useForm } from "react-hook-form";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { onChangeRutFormat } from "~/utils";

type IdentificationAgentFormProps = {
  isLoading?: boolean;
  errorMessage?: string;
  onSubmit: (data: FormInputs) => void;
  onReset?: () => void;
  rutStates?: {
    isLoading: boolean;
    isConsulted: boolean;
    isExist: boolean;
    isUserExist: boolean;
    HasUserFolio: boolean;
    isUserRegistered: boolean;
  };
};

type FormInputs = {
  rut: string;
  rut2: string;
};

const NotExistRut = () => {
  return (
    <div className="text-red-500">
      El rut indicado no se encuentra en el registro de accionistas de SerCor.
      Para mayor información, puede contactarnos al correo{" "}
      <a className="hover:underline" href="mailto:acciones@sercor.cl">
        acciones@sercor.cl
      </a>
    </div>
  );
};

export const IdentificationAgentForm: FC<IdentificationAgentFormProps> = ({
  onSubmit,
  rutStates,
  onReset,
  errorMessage,
}: IdentificationAgentFormProps) => {
  const params = useSearchParams();
  const rut2 = params[0].get("rut2") ?? null;
  const rut = params[0].get("rut") ?? null;
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm<FormInputs>();

  const isNotExistRut =
    rutStates?.isConsulted && (!rutStates?.isExist || !rutStates?.isUserExist);

  const isUserRegistered =
    rutStates?.isConsulted && rutStates?.isUserRegistered;

  const handleReset = () => {
    onReset?.();
    reset();
  };

  useEffect(() => {
    if (rut) {
      setValue("rut", onChangeRutFormat(rut, 12));
    }
    if (rut2) {
      setValue("rut2", onChangeRutFormat(rut2, 12));
    }
  }, [rut, rut2, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full mt-[32px]">
      <div>
        <SimpleInput
          placeholder="Ej: 12.345.678-K"
          classes="w-full"
          hasError={errors.rut2}
          title="Rut accionista"
          {...register("rut2", {
            onChange: (e) => {
              e.target.value = onChangeRutFormat(e.target.value, 10);
            },
            required: {
              value: true,
              message: "Campo requerido",
            },
            // pattern: {
            //   value: /^(\d{2,3}\.?)+\d+-[\da-zA-Z]$/,
            //   message: "Rut inválido",
            // },
          })}
        />
        <SimpleInput
          placeholder="Ej: 12.345.678-K"
          classes="w-full mt-[24px]"
          hasError={
            errors.rut ||
            (errorMessage
              ? {
                  message: errorMessage,
                  type: "custom",
                }
              : isNotExistRut
              ? {
                  message: <NotExistRut />,
                  type: "custom",
                }
              : isUserRegistered
              ? {
                  message: "El RUT ya se encuentra registrado",
                  type: "custom",
                }
              : undefined)
          }
          title="Rut apoderado"
          {...register("rut", {
            onChange: (e) => {
              e.target.value = onChangeRutFormat(e.target.value, 10);
            },
            required: {
              value: true,
              message: "Campo requerido",
            },
            // pattern: {
            //   value: /^(\d{2,3}\.?)+\d+-[\da-zA-Z]$/,
            //   message: "Rut inválido",
            // },
          })}
        />
      </div>
      <Button
        type={isNotExistRut || !!errorMessage ? "button" : "submit"}
        classes="h-[48px] text-s-primary w-full mb-4 hover:bg-s-primary hover:text-white mt-[24px] cursor-pointer"
        border
        onClick={isNotExistRut || !!errorMessage ? handleReset : undefined}
        rounded="xl"
        isLoading={rutStates?.isLoading}
      >
        {isNotExistRut || !!errorMessage ? "Volver" : "Siguiente"}
      </Button>
    </form>
  );
};
