import { FC, useEffect } from "react";
import { useForm } from "react-hook-form";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { onChangeRutFormat } from "~/utils";

type IdentificationAdminFormProps = {
  isLoading?: boolean;
  onSubmit: (data: FormInputs) => void;
  userHasForeign?: boolean;
  verifyRutState?: {
    userExist?: boolean;
    isForeigner?: boolean;
    isConsulted?: boolean;
  };
};

type FormInputs = {
  rut: string;
  passport: string;
};

export const IdentificationAdminForm: FC<IdentificationAdminFormProps> = ({
  onSubmit,
  verifyRutState,
  isLoading,
  userHasForeign,
}: IdentificationAdminFormProps) => {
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
            errors.rut ||
              (!verifyRutState?.userExist && verifyRutState?.isConsulted)
              ? { type: "error", message: "Ha ocurrido un error" }
              : undefined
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
          })}
        />

        {userHasForeign && (
          <SimpleInput
            placeholder="N° Pasaporte"
            classes="w-full mt-[24px]"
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
