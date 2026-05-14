import { IconEye, IconEyeOff, IconX } from "@tabler/icons-react";
import { FC, useState } from "react";
import { useForm } from "react-hook-form";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { onChangeRutFormat } from "~/utils";
import Button from "~/UI/atoms/Button/Button";
import { ForgotPasswordMainForm } from "../ForgotPasswordForm";

type LoginAdminFormProps = {
  onClose: () => void;
  isLoading?: boolean;
  onSubmit: (data: any) => void;
  hasError?: boolean;
};

type FormInputs = {
  rut: string;
  password: string;
};
export const LoginAdminForm: FC<LoginAdminFormProps> = ({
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

  const [showForgetPasswordForm, setShowForgetPasswordForm] = useState(false);

  const handleCustomSubmit = (values: FormInputs) => {
    const { rut, password } = values;
    return onSubmit && onSubmit({ rut, password });
  };

  const handleClickForgotPassword = () => {
    setShowForgetPasswordForm(true);
  };

  const [showPassword, setShowPassword] = useState(false);

  if (showForgetPasswordForm) {
    return (
      <ForgotPasswordMainForm
        userType="administrador"
        onClose={() => {
          setShowForgetPasswordForm(false);
        }}
      />
    );
  }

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
        <div className="w-[170px] h-[60px]  absolute top-[60px] left-0 right-0 m-auto ">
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
              ? {
                  type: "error",
                  message: "Ha ocurrido un error",
                }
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
          title="Contraseña"
          {...register("password", {
            required: {
              value: true,
              message: "Campo requerido",
            },
          })}
        />
        <Button
          type="button"
          style={{ padding: 0 }}
          onClick={() => handleClickForgotPassword()}
          classes="text-s-primary text-sm mt-4 cursor-pointer hover:underline"
        >
          ¿Olvidó su contraseña?
        </Button>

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
      <div />
    </div>
  );
};
