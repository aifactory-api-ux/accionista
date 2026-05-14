import { IconCheck } from "@tabler/icons-react";
import { FC } from "react";
import { useForm } from "react-hook-form";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { onChangeRutFormat } from "~/utils";

type IdentificationFormProps = {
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
  passport: string;
  is_foreigner: boolean;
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

export const IdentificationForm: FC<IdentificationFormProps> = ({
  onSubmit,
  rutStates,
  onReset,
  errorMessage,
}: IdentificationFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<FormInputs>();
  const isForeigner = watch("is_foreigner");
  const isNotExistRut =
    rutStates?.isConsulted && (!rutStates?.isExist || !rutStates?.isUserExist);
  const isUserRegistered =
    rutStates?.isConsulted && rutStates?.isUserRegistered;

  const handleReset = () => {
    onReset && onReset();
    reset();
  };


  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full mt-[32px]">
      <div>
        <SimpleInput
          placeholder="Ej: 12.345.678-K"
          classes="w-full"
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
          title="Rut"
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
        <div className="relative flex items-center my-4">
          <label htmlFor="checkbox-is_foreigner" className="cursor-pointer">
            <IconCheck
              className="absolute z-1 top-[3px] left-[1px] pointer-events-none"
              size={14}
              color="white"
            />
          </label>
          <div className="flex gap-2 items-center">
            <input
              id="checkbox-is_foreigner"
              className="checkbox-register cursor-pointer"
              type="checkbox"
              {...register("is_foreigner")}
            />
            <label htmlFor="checkbox-is_foreigner" className="text-sm">
              Extranjero
            </label>
          </div>
        </div>
        {isForeigner && (
          <SimpleInput
            placeholder="N° Pasaporte"
            classes="w-full"
            hasError={errors.passport}
            title="N° Pasaporte"
            {...register("passport", {
              required: {
                value: true,
                message: "Campo requerido",
              },
            })}
          />
        )}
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
