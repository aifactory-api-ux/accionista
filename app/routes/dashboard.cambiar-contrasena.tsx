import {
  IconCheck,
  IconCircleX,
  IconEye,
  IconEyeOff,
} from "@tabler/icons-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useResetPasswordAdmin, useResetPasswordSelf } from "~/api";
import { useGetParameterByCode } from "~/api/Parameters.api";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";

type FormInputs = {
  oldPassword: string;
  password: string;
  confirmPassword: string;
};

const ModalConfirmChangePassword = ({
  isOpen,
  onClose,
  onOk,
  isLoading,
  isSuccess,
  onFinish,
}: {
  isOpen: boolean;
  isSuccess?: boolean;
  onClose: () => void;
  onOk: () => void;
  isLoading: boolean;
  onFinish?: () => void;
}) => {
  if (isSuccess) {
    return (
      <div
        className={`${
          isOpen
            ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
            : "hidden"
        } flex justify-center items-center`}
      >
        <div className="mx-[19px]  relative max-w-[384px] w-full h-full overflow-hidden max-h-[350px] lg:max-h-[200px] overflow-y-auto bg-white  rounded-2xl p-6 text-[#374151]">
          <h1 className="text-[24px] text-t-primary text-center font-[700]">
            Cambio de contraseña exitoso
          </h1>

          <div className="flex flex-col md:flex-row  mt-6 gap-4">
            <Button
              disabled={isLoading}
              isLoading={isLoading}
              onClick={onFinish}
              classes="h-[42px] border border-s-primary bg-white text-s-primary w-[116px] rounded-2xl cursor-pointer mx-auto"
            >
              Aceptar
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${
        isOpen
          ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
          : "hidden"
      } flex justify-center items-center`}
    >
      <div className="mx-[19px]  relative max-w-[384px] w-full h-full overflow-hidden max-h-[350px] lg:max-h-[220px] overflow-y-auto bg-white  rounded-2xl p-6 text-[#374151]">
        <IconCircleX
          className="text-t-primary absolute right-[12px] top-[12px] cursor-pointer"
          size={24}
          onClick={() => onClose()}
        />
        <h1 className="text-[24px] text-t-primary text-center font-[700]">
          Cambio de contraseña
        </h1>
        <h1 className="text-md text-[#6B7280] text-center mt-[8px] max-w-[336px] mx-auto">
          ¿Está seguro que desea cambiar su contraseña?
        </h1>

        <div className="flex flex-col md:flex-row  mt-6 gap-4">
          <Button
            disabled={isLoading}
            isLoading={isLoading}
            onClick={onOk}
            classes="h-[42px] border border-s-primary bg-white text-s-primary w-[116px] rounded-2xl cursor-pointer mx-auto"
          >
            Continuar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default function DashboardCambiarContrasena() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [isOpenConfirm, setIsOpenConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const getParameterByCode = useGetParameterByCode();
  const { currentUser, logout, setIsOpenModalChangePassword } =
    useContext(AuthContext);
  const resetPasswordAdmin = useResetPasswordAdmin();
  const resetPassword = useResetPasswordSelf();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormInputs>({
    mode: "all",
  });

  const watchAll = watch();

  const currentMessage =
    errorMessage === "You cannot use a previously used password"
      ? "No puede usar una contraseña previamente utilizada"
      : errorMessage === "Activation token expired"
      ? "El token de activación ha expirado"
      : errorMessage === "Old password is incorrect"
      ? "La contraseña actual es incorrecta"
      : errorMessage;

  const parameters = useMemo(() => {
    return JSON.parse(getParameterByCode.data || "{}");
  }, [getParameterByCode.data]);

  const needSymbol = useMemo(() => {
    const requiredSymbol = ["alta", "maximo"];
    return requiredSymbol.includes(parameters.security_level);
  }, [parameters]);

  useEffect(() => {
    getParameterByCode.execute({
      params: {
        code: "passwordPolicy",
      },
    });
  }, []);

  const currentPasswordLength = useMemo(() => {
    return {
      message: `Debe tener al menos ${parameters.password_length} caracteres`,
      minLength: Number(parameters.password_length) || 9,
    };
  }, [getParameterByCode.data]);

  const password = watch("password");

  const confirmOnSubmit = (data: FormInputs) => {
    const isAdmin = currentUser?.user.rol === Role.ADMINISTRADOR;

    if (isAdmin) {
      resetPasswordAdmin.execute({
        data: {
          rut: currentUser?.user.rut,
          type: "administrador",
          oldPassword: data.oldPassword,
          newPassword: data.password,
        },
        onError: (error) => {
          setErrorMessage(error.response?.data?.message || "");
        },
      });
      return;
    } else {
      resetPassword.execute({
        data: {
          rut: currentUser?.user.rut,
          rut2: currentUser?.user.rut_accionista || undefined,
          type: currentUser?.user.rut_accionista ? "corredor" : "accionista",
          oldPassword: data.oldPassword,
          newPassword: data.password,
        },
        onError: (error) => {
          setErrorMessage(error.response?.data?.message || "");
        },
      });
    }
  };
  const onSubmit = () => {
    setIsOpenConfirm(true);
  };

  const handleFinish = () => {
    logout();
    setIsOpenModalChangePassword(false);
  };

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

  const isSuccess = useMemo(() => {
    return !!resetPasswordAdmin.data || !!resetPassword.data;
  }, [resetPasswordAdmin.data, resetPassword.data]);

  const isError = useMemo(() => {
    return !!resetPasswordAdmin.error || !!resetPassword.error;
  }, [resetPasswordAdmin.error, resetPassword.error]);

  useEffect(() => {
    return () => {
      setShowPassword(false);
      setShowConfirmPassword(false);
      setShowOldPassword(false);
      setIsOpenConfirm(false);
      resetPasswordAdmin.reset();
      resetPassword.reset();
    };
  }, []);

  useEffect(() => {
    if (isError) {
      setIsOpenConfirm(false);
    }
  }, [isError]);

  return (
    <div className="pt-[54px] pl-[20px] pr-[20px] flex flex-col xl:pt-[62px] xl:pl-[66px] xl:pr-[49px]">
      <h1 className="text-[24px] font-bold text-[#134A80] text-center mb-[54px] xl:text-start xl:mb-[32px] xl:text-[36px] xl:leading-[54px]">
        Cambiar contraseña
      </h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-[500px] w-full mx-auto xl:mx-0"
      >
        <div className="flex flex-col gap-[32px]">
          <SimpleInput
            type={showOldPassword ? "text" : "password"}
            title="Contraseña actual"
            placeholder="*************"
            endIcon={
              !showOldPassword ? (
                <IconEye
                  onClick={() => setShowOldPassword(true)}
                  className="cursor-pointer"
                  color="#6B7280"
                />
              ) : (
                <IconEyeOff
                  onClick={() => setShowOldPassword(false)}
                  className="cursor-pointer"
                  color="#6B7280"
                />
              )
            }
            hasError={errors.oldPassword}
            {...register("oldPassword", {
              required: {
                value: true,
                message: "Campo requerido",
              },
            })}
          />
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
          <div className="flex items-center justify-start  gap-[8px] mt-[32px]  w-[328px]">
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
          <div className="flex items-center  gap-[8px] mt-[25px] w-[328px]">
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
          <div className="flex items-center  gap-[8px] mt-[25px]  w-[328px]">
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
        </div>
        {isError && (
          <p className="text-md font-[400] text-[#EF4444] mt-[16px]">
            {currentMessage}
          </p>
        )}
        <ModalConfirmChangePassword
          isSuccess={isSuccess}
          isOpen={isOpenConfirm}
          onClose={() => setIsOpenConfirm(false)}
          onFinish={handleFinish}
          onOk={() => {
            confirmOnSubmit(watch());
          }}
          isLoading={resetPasswordAdmin.loading || resetPassword.loading}
        />
        <Button
          disabled={
            !isValidPassword.hasMinLength ||
            !(needSymbol
              ? isValidPassword.hasNumber && isValidPassword.hasSymbol
              : isValidPassword.hasNumber) ||
            !isValidPassword.hasUppercase ||
            Object.keys(errors).length > 0 ||
            watchAll.confirmPassword === "" ||
            watchAll.password === "" ||
            watchAll.oldPassword === ""
          }
          type="submit"
          classes="h-[48px]  w-full mb-4 bg-s-primary text-white mt-[24px] cursor-pointer"
          border
          rounded="xl"
        >
          Aceptar
        </Button>
      </form>
    </div>
  );
}
