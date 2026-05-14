import { FC, useEffect } from "react";
import { useForm } from "react-hook-form";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { onChangeRutFormat } from "~/utils";

type IdentificationAgentFormProps = {
  isLoading?: boolean;
  onSubmit: (data: FormInputs) => void;
  verifyRutState?: {
    userExist?: boolean;
    isConsulted?: boolean;
  };
};

type FormInputs = {
  rut: string;
  rut2: string;
};

export const IdentificationAgentForm: FC<IdentificationAgentFormProps> = ({
  onSubmit,
  verifyRutState,
  isLoading,
}: IdentificationAgentFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormInputs>();

  useEffect(() => {
    return () => {
      reset();
    };
  }, []);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full mt-[32px]">
      <div>
        <SimpleInput
          placeholder="Ej: 12.345.678-K"
          classes="w-full"
          hasError={
            errors.rut2 ||
            (!verifyRutState?.userExist && verifyRutState?.isConsulted)
              ? { type: "error", message: "Ha ocurrido un error" }
              : undefined
          }
          title="Rut accionista"
          {...register("rut2", {
            onChange: (e) => {
              e.target.value = onChangeRutFormat(e.target.value, 10);
            },
            required: {
              value: true,
              message: "Campo requerido",
            },
          })}
        />
        <SimpleInput
          placeholder="Ej: 12.345.678-K"
          classes="w-full mt-[24px]"
          hasError={
            errors.rut ||
            (!verifyRutState?.userExist && verifyRutState?.isConsulted)
              ? { type: "error", message: "Ha ocurrido un error" }
              : undefined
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
          })}
        />
      </div>
      <Button
        type="submit"
        classes="h-[48px] text-s-primary w-full mb-4 hover:bg-s-primary hover:text-white mt-[24px] cursor-pointer"
        border
        rounded="xl"
        isLoading={isLoading}
      >
        Siguiente
      </Button>
    </form>
  );
};
