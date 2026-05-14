import { useNavigate } from "@remix-run/react";
import { IconCircleX, IconInfoCircle } from "@tabler/icons-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useGetParameterByCode,
  useGetParameters,
  useUpdateParameters,
} from "~/api/Parameters.api";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";

const segurityLevelsOptions = [
  {
    cod: "media",
    val: "Media",
  },
  {
    cod: "alta",
    val: "Alta",
  },
  {
    cod: "maximo",
    val: "Máximo",
  },
];

const securityLevelDic: Record<
  string,
  {
    password_length: number;
    differents_password: number;
    failure_attemps: number;
    activation_time: number;
    access_time: number;
  }
> = {
  media: {
    password_length: 12,
    differents_password: 5,
    failure_attemps: 5,
    activation_time: 48,
    access_time: 30,
  },
  alta: {
    password_length: 16,
    differents_password: 10,
    failure_attemps: 3,
    activation_time: 24,
    access_time: 15,
  },
  maximo: {
    password_length: 17,
    differents_password: 20,
    failure_attemps: 2,
    activation_time: 12,
    access_time: 7,
  },
};

const passwordLengthDic: Record<string, { min: number; max: number }> = {
  media: {
    min: 8,
    max: 12,
  },
  alta: {
    min: 12,
    max: 16,
  },
  maximo: {
    min: 17,
    max: 100,
  },
};

const ModalChangeSuccess = ({
  isOpen,
  onClose,
  onOk,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOk: () => void;
}) => {
  return (
    <div
      className={`${
        isOpen
          ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
          : "hidden"
      } flex justify-center items-center`}
    >
      <div className="mx-[19px]  relative max-w-[384px] w-full h-full overflow-hidden max-h-max overflow-y-auto bg-white  rounded-2xl p-6 text-[#374151]">
        <IconCircleX
          className="text-t-primary absolute right-[12px] top-[12px] cursor-pointer"
          size={24}
          onClick={() => onClose()}
        />
        <div>
          <h1 className="text-2xl text-t-primary text-center font-[700] ">
            Guardado con éxito
          </h1>
        </div>

        <div className="flex   mt-6 gap-4 justify-center">
          <Button
            onClick={onOk}
            classes="h-[42px] max-w-[101px] bg-s-primary text-white w-full rounded-2xl cursor-pointer"
          >
            Aceptar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const form = useForm({
    mode: "onChange",
  });
  const securityLevel = form.watch("security_level");
  const getParameterByCode = useGetParameterByCode();
  const getParameters = useGetParameters();
  useEffect(() => {
    getParameterByCode.execute({
      params: {
        code: "passwordPolicy",
      },
    });
    getParameters.execute({});
  }, []);

  const parameters = useMemo(() => {
    try {
      return JSON.parse(getParameterByCode.data || "{}");
    } catch (error) {
      console.error("Error parsing parameters:", error);
      return {};
    }
  }, [getParameterByCode.data]);

  const updateParameters = useUpdateParameters();
  const [isOpenModalSuccess, setIsOpenModalSuccess] = useState(false);
  const { currentUser, isLogged } = useContext(AuthContext);
  const navigate = useNavigate();
  const isHighOrMaximum =
    securityLevel === "alta" || securityLevel === "maximo";
  const isAdmin = currentUser.user.rol === Role.ADMINISTRADOR;

  const handleSubmit = (data) => {
    updateParameters.execute({
      data: {
        passwordPolicy: JSON.stringify(data),
        notification_email: data.notification_email,
      },
      onSuccess(res) {
        getParameterByCode.execute({
          params: {
            code: "passwordPolicy",
          },
        });
        setIsOpenModalSuccess(true);
      },
    });
  };

  const handleChangeSecurityLevel = (e: any) => {
    const securitySettings = securityLevelDic[e.target.value];
    if (securitySettings) {
      form.setValue("password_length", securitySettings.password_length);
      form.setValue(
        "differents_password",
        securitySettings.differents_password
      );
      form.setValue("failure_attemps", securitySettings.failure_attemps);
      form.setValue("activation_time", securitySettings.activation_time);
      form.setValue("access_time", securitySettings.access_time);
    }
  };

  useEffect(() => {
    const securitySettings = securityLevelDic[securityLevel];
    if (securitySettings && !parameters.security_level) {
      form.setValue("password_length", securitySettings.password_length);
      form.setValue(
        "differents_password",
        securitySettings.differents_password
      );
      form.setValue("failure_attemps", securitySettings.failure_attemps);
      form.setValue("activation_time", securitySettings.activation_time);
      form.setValue("access_time", securitySettings.access_time);
    }
  }, [securityLevel, parameters.security_level]);

  useEffect(() => {
    if (parameters) {
      form.reset({
        ...parameters,
      });
    }
  }, [parameters]);

  useEffect(() => {
    if (getParameters?.data) {
      const findNotificationEmail = getParameters?.data.find(
        (param) => Object.keys(param)[0] === "notification_email"
      );
      if (findNotificationEmail) {
        form.setValue(
          "notification_email",
          findNotificationEmail.notification_email
        );
      }
    }
  }, [getParameters?.data]);

  const isDisabled = !currentUser.user?.principal;

  useEffect(() => {
    if (isLogged && isDisabled) {
      navigate("/dashboard");
    }
  }, [isLogged, isDisabled]);

  useEffect(() => {
    if (!isAdmin && currentUser.user?.rol) {
      navigate("/dashboard");
    }
  }, [isAdmin, currentUser]);

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        Parámetros
      </h1>
      <h1 className="text-center lg:text-left text-xl lg:text-2xl font-bold text-[#134A80] mt-4">
        Configuración de contraseña
      </h1>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8"
      >
        <SimpleSelect
          disabled={isDisabled}
          defaultValue="Seleccione"
          options={segurityLevelsOptions}
          title="Nivel de seguridad"
          value={form.watch("security_level") || ""}
          hasError={form.formState.errors.security_level}
          {...form.register("security_level", {
            required: "Este campo es obligatorio",
            onChange: (e) => {
              form.setValue("security_level", e.target.value);
              handleChangeSecurityLevel(e);
            },
          })}
        />
        <div className="relative">
          <SimpleInput
            disabled={isDisabled}
            min={passwordLengthDic[securityLevel]?.min}
            max={passwordLengthDic[securityLevel]?.max}
            title="Largo de contraseña"
            floatHint
            hint={`El largo de la contraseña debe ser entre ${passwordLengthDic[securityLevel]?.min} y ${passwordLengthDic[securityLevel]?.max} caracteres`}
            type="number"
            hasError={form.formState.errors.password_length}
            {...form.register("password_length", {
              max: {
                value: passwordLengthDic[securityLevel]?.max || 100,
                message: `El valor máximo es ${
                  passwordLengthDic[securityLevel]?.max || 100
                }`,
              },
              min: {
                value: passwordLengthDic[securityLevel]?.min || 8,
                message: `El valor mínimo es ${
                  passwordLengthDic[securityLevel]?.min || 8
                }`,
              },

              onChange: (e) => {
                const value = parseInt(e.target.value, 10);
                e.target.value = `${value}`.slice(0, 3);
              },
            })}
          />
          <div className="absolute top-0 right-0 button-container">
            <IconInfoCircle className="text-s-primary " />
            <div className="absolute top-0 left-0 ">
              <div className={`tooltip-parametro max-w-[300px]`}>
                Cantidad de caracteres que tendrá la contraseña
                <div className="arrow-shape-parametro"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="md:col-span-2 md:w-[50%]">
          <div className="mb-2 text-[#374151] text-sm">
            Nivel de seguridad de tu contraseña:{" "}
            {
              segurityLevelsOptions?.find(
                (level) => level.cod === securityLevel
              )?.val
            }
          </div>
          <div className="flex gap-8 flex-wrap">
            <div className="h-[25px] text-sm flex items-center px-[19px] bg-[#DEF7EC] rounded-md">
              Minúsculas (a-z)
            </div>
            <div className="h-[25px] text-sm flex items-center px-[19px] bg-[#DEF7EC] rounded-md">
              Mayúscula (A-Z)
            </div>
            <div className="h-[25px] text-sm flex items-center px-[19px] bg-[#DEF7EC] rounded-md">
              Números (0-9)
            </div>
            <div
              className={`h-[25px] text-sm flex items-center px-[19px] ${
                isHighOrMaximum ? "bg-[#DEF7EC]" : "bg-[#E5E7EB]"
              }  rounded-md`}
            >
              Caracteres especiales (@,#,$,etc)
            </div>
          </div>
        </div>
        <div className="relative">
          <SimpleInput
            title="Contraseñas distintas"
            type="number"
            hasError={form.formState.errors.differents_password}
            {...form.register("differents_password", {
              max: {
                value: 99,
                message: "El valor máximo es 100",
              },
              onChange: (e) => {
                const value = parseInt(e.target.value, 10);
                e.target.value = `${value}`.slice(0, 3);
              },
            })}
          />
          <div className="absolute top-0 right-0 button-container">
            <IconInfoCircle className="text-s-primary " />
            <div className="absolute top-0 left-0 ">
              <div className={`tooltip-parametro max-w-[300px]`}>
                Cantidad de contraseñas antes de permitir una anterior
                <div className="arrow-shape-parametro"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="relative">
          <SimpleInput
            title="Cantidad intentos fallidos"
            type="number"
            hasError={form.formState.errors.failure_attemps}
            {...form.register("failure_attemps", {
              max: {
                value: 100,
                message: "El valor máximo es 100",
              },
              onChange: (e) => {
                const value = parseInt(e.target.value, 10);
                e.target.value = `${value}`.slice(0, 3);
              },
            })}
          />

          <div className="absolute top-0 right-0 button-container">
            <IconInfoCircle className="text-s-primary " />
            <div className="absolute top-0 left-0 ">
              <div className={`tooltip-parametro max-w-[300px]`}>
                Cantidad de intentos fallidos de contraseñas
                <div className="arrow-shape-parametro"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="relative">
          <SimpleInput
            title="Vigencias de activación (hr)"
            type="number"
            hasError={form.formState.errors.activation_time}
            {...form.register("activation_time", {
              min: {
                value: 1,
                message: "El valor mínimo es 1",
              },
              max: {
                value: 168,
                message: "El valor máximo es 168",
              },
              onChange: (e) => {
                const value = parseInt(e.target.value, 10);
                e.target.value = `${value}`.slice(0, 3);
              },
            })}
          />

          <div className="absolute top-0 right-0 button-container">
            <IconInfoCircle className="text-s-primary " />
            <div className="absolute top-0 left-0 ">
              <div className={`tooltip-parametro max-w-[300px]`}>
                Cantidad de tiempo en horas para que el usuario active su clave
                <div className="arrow-shape-parametro"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="relative">
          {" "}
          <SimpleInput
            title="Vigencia de acceso (días)"
            type="number"
            hasError={form.formState.errors.access_time}
            {...form.register("access_time", {
              min: {
                value: 1,
                message: "El valor mínimo es 1",
              },
              max: {
                value: 365,
                message: "El valor máximo es 365",
              },
              onChange: (e) => {
                const value = parseInt(e.target.value, 10);
                e.target.value = `${value}`.slice(0, 3);
              },
            })}
          />
          <div className="absolute top-0 right-0 button-container">
            <IconInfoCircle className="text-s-primary " />
            <div className="absolute top-0 left-0 ">
              <div className={`tooltip-parametro max-w-[300px]`}>
                Cantidad de tiempo en días para que el usuario ingrese con su
                contraseña activada
                <div className="arrow-shape-parametro"></div>
              </div>
            </div>
          </div>
        </div>
        <h1 className="text-center lg:text-left text-xl lg:text-2xl font-bold text-[#134A80] mt-4 col-span-2">
          Notificaciones
        </h1>
        <div>
          <SimpleInput
            title="Email para notificación"
            hasError={form.formState.errors.notification_email}
            floatHint
            type="email"
            {...form.register("notification_email", {
              required: "Este campo es obligatorio",
              pattern: {
                value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                message: "El formato del correo no es válido",
              },
              maxLength: {
                value: 254,
                message: "El correo no puede tener más de 254 caracteres",
              },
              onChange: (e) => {
                const value = e.target.value;
                e.target.value = `${value}`.slice(0, 254);
              },
            })}
          />
        </div>

        <div className="flex items-center mt-[30px] gap-4">
          <Button
            type="button"
            rounded="xl"
            border
            disabled={isDisabled || updateParameters.loading}
            classes="w-full min-w-[116px] border-[#1A56DB] cursor-pointer h-[52px] max-w-[101px]"
          >
            <div className="flex gap-2 text-[#1A56DB]">
              <p className="font-bold">Cancelar</p>
            </div>
          </Button>
          <Button
            type="submit"
            disabled={isDisabled || updateParameters.loading}
            isLoading={updateParameters.loading}
            classes="h-[52px] max-w-[101px] bg-s-primary text-white w-full rounded-2xl cursor-pointer"
          >
            Aceptar
          </Button>
        </div>
        <ModalChangeSuccess
          isOpen={isOpenModalSuccess}
          onClose={() => {
            setIsOpenModalSuccess(false);
            form.reset();
            getParameters.execute({});
          }}
          onOk={() => {
            setIsOpenModalSuccess(false);
            form.reset();
            getParameters.execute({});
          }}
        />
      </form>
    </div>
  );
}
