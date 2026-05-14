import { useNavigate } from "@remix-run/react";
import { IconCircleX } from "@tabler/icons-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useCreateUser } from "~/api/Users.api";
import Button from "~/UI/atoms/Button/Button";

import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { onChangeRutFormat } from "~/utils";

const statusOptions = [
  {
    cod: "active",
    val: "Activo",
  },
  {
    cod: "suspended",
    val: "Inactivo",
  },
];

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
            Usuario creado con éxito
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

const ModalShowError = ({
  isOpen,
  onClose,
  message,
}: {
  isOpen: boolean;
  onClose: () => void;
  message: string;
}) => {
  return (
    <div
      className={`${
        isOpen
          ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
          : "hidden"
      } flex justify-center items-center`}
    >
      <div className="bg-white rounded-2xl p-6 lg:w-[384px] w-full relative">
        <IconCircleX
          className="text-t-primary absolute right-[12px] top-[12px] cursor-pointer"
          size={24}
          onClick={() => onClose()}
        />

        <h1 className="text-t-primary text-2xl text-center font-bold mt-4">
          Ha ocurrido un error
        </h1>
        <p className="text-center mt-2 text-[#374151] text-[18px]">{message}</p>
        <Button
          type="button"
          rounded="xl"
          border
          onClick={() => onClose()}
          classes="h-[42px] max-w-[101px] m-auto mt-4 bg-s-primary text-white w-full rounded-2xl cursor-pointer"
        >
          Aceptar
        </Button>
      </div>
    </div>
  );
};

export default function App() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const [isOpenModalSuccess, setIsOpenModalSuccess] = useState(false);
  const navigate = useNavigate();
  const createUser = useCreateUser();
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const onSubmit = (data: any) => {
    createUser.execute({
      data: {
        role: "administrador",
        firstName: data.name,
        lastName: data.lastname,
        email: data.email,
        status: data.status,
        rut: data.rut,
      },
      onSuccess: () => {
        setIsOpenModalSuccess(true);
      },
      onError: (error) => {
        setHasError(true);
        const errorMessage = error.response?.data?.message || "";
        const message =
          errorMessage === "Email already exists"
            ? "El correo electrónico ya está en uso"
            : errorMessage === "Rut already exists"
            ? "El RUT ya está en uso"
            : "Ha ocurrido un error inesperado";
        setErrorMessage(message);
      },
    });
  };

  const resetView = () => {
    setIsOpenModalSuccess(false);
    createUser.reset();
    navigate("/dashboard/mantenedor/usuarios");
  };

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        Crear un usuario Administrador
      </h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-[32px] grid grid-cols-1  lg:grid-cols-[1fr_1fr_1fr] gap-[32px] items-end justify-start"
      >
        <SimpleInput
          classes="col-span-1"
          title="RUT"
          placeholder="00.000.000-0"
          floatHint
          hasError={errors.rut}
          {...register("rut", {
            onChange: (e) => {
              e.target.value = onChangeRutFormat(e.target.value, 10);
            },
            required: "Este campo es requerido",
          })}
        />
        <SimpleInput
          classes="col-span-1"
          title="Nombre"
          placeholder="Nombre"
          floatHint
          hasError={errors.name}
          {...register("name", {
            required: "Este campo es requerido",
          })}
        />
        <SimpleInput
          classes="col-span-1"
          title="Apellido"
          placeholder="Apellido Apellido"
          floatHint
          hasError={errors.lastname}
          {...register("lastname", {
            required: "Este campo es requerido",
          })}
        />

        <SimpleInput
          classes="col-span-1"
          title="Correo Electrónico"
          placeholder="ejemplo@sercor.cl"
          floatHint
          hasError={errors.email}
          {...register("email", {
            required: "Este campo es requerido",
          })}
        />

        <SimpleSelect
          defaultValue="Seleccionar estado"
          options={statusOptions}
          classes="col-span-1"
          title="Estado"
          hasError={errors.status}
          floatError
          {...register("status", {
            required: "Este campo es requerido",
          })}
        />

        <div className="flex mt-[32px] gap-4 justify-start col-span-1">
          <div className="w-full md:w-[10%] min-w-[116px] ">
            <Button
              type="button"
              rounded="xl"
              border
              disabled={createUser.loading}
              onClick={() => {
                createUser.reset();
                navigate("/dashboard/mantenedor/usuarios");
              }}
              classes="w-full min-w-[116px] h-[52px] border-[#1A56DB] cursor-pointer"
            >
              <div className="flex gap-2 text-[#1A56DB]">
                <p className="font-bold">Cancelar</p>
              </div>
            </Button>
          </div>

          <Button
            type="submit"
            rounded="xl"
            border
            isLoading={createUser.loading}
            disabled={createUser.loading}
            classes="w-full md:w-[10%]  min-w-[116px] border-s-primary  h-[52px] bg-s-primary cursor-pointer"
          >
            <div className="flex gap-2 text-white">
              <p className="font-bold">Guardar</p>
            </div>
          </Button>
        </div>
      </form>

      <ModalChangeSuccess
        isOpen={isOpenModalSuccess}
        onClose={() => resetView()}
        onOk={() => {
          resetView();
        }}
      />
      <ModalShowError
        isOpen={hasError}
        onClose={() => {
          setHasError(false);
          setErrorMessage("");
        }}
        message={errorMessage}
      />
    </div>
  );
}
