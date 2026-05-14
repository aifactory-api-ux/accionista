import { IconEye, IconEyeOff } from "@tabler/icons-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { onChangeRutFormat } from "~/utils";
type FormInputs = {
  rut: string;
  rut2: string;
  password: string;
};

type AgentFormProps = {
  onSubmit: (data: FormInputs) => void;
  isLoading?: boolean;
  onClickRegister?: () => void;
  onClickForgotPassword?: (userType: string) => void;
  hasError?: boolean;
  authError?: any;
};

export const AgentForm: React.FC<AgentFormProps> = ({
  onSubmit,
  isLoading = false,
  onClickRegister,
  onClickForgotPassword,
  hasError,
  authError,
}: AgentFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInputs>();
  const [showPassword, setShowPassword] = useState(false);

  const userNotFound = authError?.message === "User not found in database";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full px-[29px] lg:px-[42px] mt-[32px]"
    >
      <SimpleInput
        placeholder="Ej: 12.345.678-K"
        classes="w-full"
        hasError={
          userNotFound
            ? {
                type: "error",
                message: "",
              }
            : errors.rut2 ?? hasError
            ? {
                type: "error",
                message: "Ha ocurrido un error",
              }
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
          userNotFound
            ? {
                type: "error",
                message: "",
              }
            : errors.rut ?? hasError
            ? {
                type: "error",
                message: "Ha ocurrido un error",
              }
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
          userNotFound
            ? {
                type: "error",
                message: (
                  <span>
                    El RUT indicado no se encuentra en el Registro de
                    Accionistas de SerCor. Para crear una cuenta, por favor haga
                    click en <span className="font-bold">Solicitar Clave</span>
                  </span>
                ),
              }
            : errors.password ?? hasError
            ? {
                type: "error",
                message: "Ha ocurrido un error",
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
        onClick={() => onClickForgotPassword?.("corredor")}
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
      <div className="flex items-center gap-1 text-sm justify-center">
        <p className="text-s-primary">¿No posee clave?</p>{" "}
        <Button
          onClick={onClickRegister}
          type="button"
          style={{ padding: 0 }}
          classes="text-s-primary font-bold hover:underline cursor-pointer"
        >
          Solicitar clave
        </Button>
      </div>
    </form>
  );
};
