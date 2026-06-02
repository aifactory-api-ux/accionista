import { IconEye, IconEyeOff, IconX } from "@tabler/icons-react";
import { FC, useState } from "react";
import { useForm } from "react-hook-form";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { onChangeRutFormat } from "~/utils";
import Button from "~/UI/atoms/Button/Button";

type LoginAuditorFormProps = {
  onClose: () => void;
  isLoading?: boolean;
  onSubmit: (data: any) => void;
  hasError?: boolean;
};

type FormInputs = {
  rut: string;
  password: string;
};

export const LoginAuditorForm: FC<LoginAuditorFormProps> = ({
  onClose,
  isLoading,
  hasError,
  onSubmit,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInputs>();

  const [showPassword, setShowPassword] = useState(false);

  const handleCustomSubmit = (values: FormInputs) => {
    return onSubmit && onSubmit({ rut: values.rut, password: values.password });
  };

  return (
    <div className="h-full flex flex-col items-center justify-center">
      <div className="absolute top-0 w-full ">
        <button
          type="button"
          onClick={onClose}
          className="self-end mr-4 cursor-pointer absolute top-0 right-0 mt-[24px]"
        >
          <IconX className="text-s-primary" size={24} />
        </button>
        <div className="w-[170px] h-[60px] absolute top-[60px] left-0 right-0 m-auto">
          <img src="/logo-black.svg" alt="logo" />
        </div>
      </div>
      <form
        onSubmit={handleSubmit(handleCustomSubmit)}
        className="w-full px-[29px] lg:px-[42px] mt-[32px]"
      >
        <SimpleInput
          placeholder="Ej: 12.345.678-K"
          classes="w-full"
          hasError={
            errors.rut ?? hasError
              ? { type: "error", message: "Ha ocurrido un error" }
              : undefined
          }
          title="Rut Auditor"
          {...register("rut", {
            onChange: (e) => {
              e.target.value = onChangeRutFormat(e.target.value, 10);
            },
            required: { value: true, message: "Campo requerido" },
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
              ? { message: "Ha ocurrido un error", type: "error" }
              : undefined
          }
          title="Contraseña Auditor"
          {...register("password", {
            required: { value: true, message: "Campo requerido" },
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
            <div className="flex justify-center">
              <div
                style={{ border: "4px solid #ffffff" }}
                className="loader-spinner"
              ></div>
            </div>
          ) : (
            <span>Iniciar sesión</span>
          )}
        </Button>
      </form>
      <div />
    </div>
  );
};
