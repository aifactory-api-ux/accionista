import { IconCheck, IconEye, IconEyeOff } from "@tabler/icons-react";
import { FC, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetParameterByCode } from "~/api/Parameters.api";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";

type PasswordFormProps = {
  isLoading?: boolean;
  onSubmit: (data: FormInputs) => void;
  errorMessage?: string;
};

type FormInputs = {
  password: string;
  confirmPassword: string;
};

export const PasswordForm: FC<PasswordFormProps> = ({
  isLoading = false,
  onSubmit,
  errorMessage,
}: PasswordFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormInputs>();

  const currentMessage =
    errorMessage === "You cannot use a previously used password"
      ? "No puede usar una contraseña previamente utilizada"
      : errorMessage === "Activation token expired"
        ? "El token de activación ha expirado"
        : errorMessage;

  const getParameterByCode = useGetParameterByCode();

  useEffect(() => {
    getParameterByCode.execute({
      params: {
        code: "passwordPolicy",
      },
    });
  }, []);

  const parameters = useMemo(() => {
    return JSON.parse(getParameterByCode.data || "{}");
  }, [getParameterByCode.data]);

  const needSymbol = useMemo(() => {
    const requiredSymbol = ["alta", "maximo"];
    return requiredSymbol.includes(parameters.security_level);
  }, [parameters]);

  const currentPasswordLength = useMemo(() => {
    return {
      message: `Debe tener al menos ${parameters.password_length} caracteres`,
      minLength: Number(parameters.password_length) || 9,
    };
  }, [getParameterByCode.data]);

  const password = watch("password");

  const isValidPassword = useMemo(() => {
    const hasUppercase = /[A-Z]/.test(password);
    const hasSymbol = /[.#?!@$%^&*-]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasMinLength = password?.length >= currentPasswordLength.minLength;

    return {
      hasUppercase,
      hasSymbol,
      hasNumber,
      hasMinLength,
    };
  }, [password]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-[32px]">
      <div className="flex flex-col gap-[32px]">
        <SimpleInput
          type={showPassword ? "text" : "password"}
          title="Nueva contraseña"
          placeholder="*************"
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
          hasError={errors.password}
          {...register("password", {
            required: {
              value: true,
              message: "Campo requerido",
            },
            pattern: {
              value: /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[\d.#?!@$%^&*-]).{9,}$/,
              message: "Contraseña invalida",
            },
          })}
        />
        <SimpleInput
          title="Repita su contraseña"
          placeholder="*************"
          type={showConfirmPassword ? "text" : "password"}
          onPaste={(e) => e.preventDefault()}
          endIcon={
            !showConfirmPassword ? (
              <IconEye
                onClick={() => setShowConfirmPassword(true)}
                className="cursor-pointer"
                color="#6B7280"
              />
            ) : (
              <IconEyeOff
                onClick={() => setShowConfirmPassword(false)}
                className="cursor-pointer"
                color="#6B7280"
              />
            )
          }
          hasError={errors.confirmPassword}
          {...register("confirmPassword", {
            required: {
              value: true,
              message: "Campo requerido",
            },
            validate: (value) => {
              if (value !== password) {
                return "Las contraseñas no coinciden";
              }
            },
          })}
        />
      </div>
      <div>
        <div className="flex items-center  gap-[8px] mt-[32px] m-auto w-[328px]">
          <div className="relative w-[16px] h-[16px] flex items-center">
            <label htmlFor="checkbox" className="cursor-pointer">
              <IconCheck
                className="absolute z-1 top-[1px] left-[1px]"
                size={14}
                color="white"
              />
            </label>
            <input
              checked={isValidPassword.hasUppercase}
              disabled
              className="checkbox-register"
              type="checkbox"
            />
          </div>
          <span className="text-[#111928] text-sm">
            Debe contener al menos una mayúscula
          </span>
        </div>
        <div className="flex items-center  gap-[8px] mt-[25px] m-auto w-[328px]">
          <div className="relative w-[16px] h-[16px] flex items-center">
            <label htmlFor="checkbox" className="cursor-pointer">
              <IconCheck
                className="absolute z-1 top-[1px] left-[1px]"
                size={14}
                color="white"
              />
            </label>
            <input
              checked={
                needSymbol
                  ? isValidPassword.hasNumber && isValidPassword.hasSymbol
                  : isValidPassword.hasNumber
              }
              disabled
              className="checkbox-register"
              type="checkbox"
            />
          </div>
          <span className="text-[#111928] text-sm">
            Debe contener números {needSymbol ? "y símbolos" : ""}
          </span>
        </div>
        <div className="flex items-center  gap-[8px] mt-[25px] m-auto w-[328px]">
          <div className="relative w-[16px] h-[16px] flex items-center">
            <label htmlFor="checkbox" className="cursor-pointer">
              <IconCheck
                className="absolute z-1 top-[1px] left-[1px]"
                size={14}
                color="white"
              />
            </label>
            <input
              checked={isValidPassword.hasMinLength}
              disabled
              className="checkbox-register"
              type="checkbox"
            />
          </div>
          <span className="text-[#111928] text-sm">
            Debe tener al menos {currentPasswordLength.minLength} caracteres
          </span>
        </div>

        {currentMessage && (
          <p className="text-md font-[400] text-[#EF4444] mt-[16px]">
            {currentMessage}
          </p>
        )}
      </div>
      <Button
        type="submit"
        classes="h-[48px] text-s-primary w-full mb-4 hover:bg-s-primary hover:text-white mt-[24px] cursor-pointer"
        border
        rounded="xl"
        disabled={isLoading}
        isLoading={isLoading}
      >
        Aceptar
      </Button>
    </form>
  );
};
