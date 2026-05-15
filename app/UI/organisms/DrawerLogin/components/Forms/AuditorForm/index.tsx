import { IconEye, IconEyeOff } from "@tabler/icons-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { onChangeRutFormat } from "~/utils";
type FormInputs = {
  rut: string;
  password: string;
};

type AuditorFormProps = {
  onSubmit: (data: FormInputs) => void;
  isLoading?: boolean;
  hasError?: boolean;
};

export const AuditorForm: React.FC<AuditorFormProps> = ({
  onSubmit,
  isLoading = false,
  hasError,
}: AuditorFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInputs>();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full px-[29px] lg:px-[42px] mt-[32px]"
    >
      <SimpleInput
        placeholder="Ej: 12.345.678-K"
        classes="w-full"
        hasError={
          errors.rut ?? hasError
            ? {
                type: "error",
                message: "Ha ocurrido un error",
              }
            : undefined
        }
        title="Rut Auditor"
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
      <SimpleInput
        placeholder="************"
        classes="w-full mt-[24px]"
        type={showPassword ? "text" : "password"}
        endIcon={
          !showPassword ? (
            <IconEye
              onClick={() => setShowPassword(true)}
              className="cursor-pointer"
              color="#6B7280"
            />
          ) : (
            <IconEyeOff
              onClick={() => setShowPassword(false)}
              className="cursor-pointer"
              color="#6B7280"
            />
          )
        }
        hasError={
          errors.password ?? hasError
            ? {
                message: "Ha ocurrido un error",
                type: "error",
              }
            : undefined
        }
        title="Contraseña Auditor"
        {...register("password", {
          required: {
            value: true,
            message: "Campo requerido",
          },
        })}
      />
      <Button
        type="submit"
        classes={`text-s-primary w-full mb-4 hover:bg-s-primary hover:text-white h-[48px] mt-[24px] cursor-pointer ${
          isLoading && "bg-s-primary text-white"
        }`}
        border
        rounded="xl"
      >
        {isLoading ? (
          <div className=" flex justify-center">
            <div
              style={{
                border: "4px solid #ffffff",
              }}
              className="loader-spinner"
            ></div>
          </div>
        ) : (
          <span>Iniciar sesión</span>
        )}
      </Button>
    </form>
  );
};