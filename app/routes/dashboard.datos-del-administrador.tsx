import { useNavigate } from "@remix-run/react";
import { IconCircleX, IconInfoCircle } from "@tabler/icons-react";
import { useContext, useEffect, useState } from "react";
import { set, useForm } from "react-hook-form";
import { useGetUserDataAdmin, useUpdateUserDataAdmin } from "~/api/Users.api";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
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

const ModalApproveChange = ({
  isOpen,
  onClose,
  onOk,
  isLoading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOk: () => void;
  isLoading: boolean;
}) => {
  return (
    <div
      className={`${
        isOpen
          ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
          : "hidden"
      } flex justify-center items-center`}
    >
      <div className="mx-[19px]  relative max-w-[500px] w-full h-full overflow-hidden max-h-[350px] lg:max-h-[270px] overflow-y-auto bg-white  rounded-2xl p-6 text-[#374151]">
        <div className="flex justify-center">
          <IconInfoCircle className="text-s-primary" size={58} />
        </div>
        <h1 className="text-2xl text-t-primary text-center font-[600] mt-6">
          ¿Está seguro que desea editar los datos?
        </h1>

        <div className="flex flex-col md:flex-row  mt-6 gap-4">
          <Button
            disabled={isLoading}
            onClick={onClose}
            classes="h-[42px] bg-white border border-s-primary text-s-primary hover:bg-s-primary hover:text-white w-full rounded-2xl cursor-pointer"
          >
            Rechazar
          </Button>
          <Button
            disabled={isLoading}
            isLoading={isLoading}
            onClick={onOk}
            classes="h-[42px] bg-s-primary text-white w-full rounded-2xl cursor-pointer"
          >
            Aceptar
          </Button>
        </div>
      </div>
    </div>
  );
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
            Cambios guardados con éxito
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

const normalizeEmail = (email: string, rut: string) => {
  if (!email) return email;
  return String(email).replace(/\+[^@]+/, "");
};
const formatEmailWithRut = (email: string, rut: string) => {
  if (!email || !rut) return email;
  const [user, domain] = email.split("@");
  if (!domain) return email;
  return `${user}+${rut}@${domain}`;
};

export default function App() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
    watch,
    reset,
  } = useForm();
  const navigate = useNavigate();

  const [isOpenModalSuccess, setIsOpenModalSuccess] = useState(false);
  const [canEdit, setCanEdit] = useState(false);
  const [isOpenModalApproveChange, setIsOpenModalApproveChange] =
    useState(false);

  const updateUserDataAdmin = useUpdateUserDataAdmin();
  const getUserDataAdmin = useGetUserDataAdmin();
  const { currentUser, logout } = useContext(AuthContext);

  const isAdminPrincipal = currentUser.user.principal;
  const isAdmin = currentUser.user.rol === Role.ADMINISTRADOR;

  const onSubmit = () => {
    setIsOpenModalApproveChange(true);
  };

  const handleUpdateUser = () => {
    const data = getValues();
    updateUserDataAdmin.execute({
      data: {
        id: getUserDataAdmin.data.id,
        userId: getUserDataAdmin.data.userId,
        rut: data.rut.replaceAll(".", ""),
        nombre: data.name,
        email: formatEmailWithRut(data.email, data.rut),
        status: data.status,
      },
      onSuccess: () => {
        setIsOpenModalSuccess(true);
        setCanEdit(false);
      },
    });
  };

  const resetView = () => {
    setIsOpenModalSuccess(false);
    updateUserDataAdmin.reset();
    const data = getValues();
    if (
      data.email !== getUserDataAdmin.data.email ||
      data.status === "suspended"
    ) {
      logout();
    }
  };

  useEffect(() => {
    if (getUserDataAdmin.data) {
      const user = getUserDataAdmin.data;
      reset({
        rut: onChangeRutFormat(user.rut, 12),
        name: user.nombre,
        email: normalizeEmail(user.email, user.rut),
        status: "active",
      });
    }
  }, [getUserDataAdmin.data]);

  useEffect(() => {
    getUserDataAdmin.execute({});

    return () => {
      getUserDataAdmin.reset();
    };
  }, []);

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
        Datos administrador
      </h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-[32px] grid grid-cols-1  lg:grid-cols-[1fr_1fr_1fr] gap-[32px] items-end justify-start"
      >
        <SimpleInput
          classes="col-span-1"
          title="RUT"
          disabled
          placeholder="00.000.000-0"
          floatHint
          hasError={errors.rut}
          {...register("rut", {
            onChange: (e) => {
              e.target.value = onChangeRutFormat(e.target.value, 12);
            },
            required: "Este campo es requerido",
          })}
        />
        <SimpleInput
          classes={"col-span-1"}
          inputClass={`${canEdit && "!border-[#1A56DB]"}`}
          title="Nombre"
          disabled={!isAdminPrincipal || !canEdit}
          placeholder="Nombre"
          floatHint
          hasError={errors.name}
          {...register("name", {
            required: "Este campo es requerido",
          })}
        />
        <SimpleInput
          disabled={!isAdminPrincipal || !canEdit}
          inputClass={`${canEdit && "!border-[#1A56DB]"}`}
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
          inputClass={`${canEdit && "!border-[#1A56DB]"}`}
          disabled={!isAdminPrincipal || !canEdit}
          options={statusOptions}
          classes="col-span-1"
          title="Estado"
          hasError={errors.status}
          value={watch("status")}
          floatError
          {...register("status", {
            required: "Este campo es requerido",
          })}
        />
      </form>

      <div className=" min-w-[116px] mt-[32px] flex flex-col md:flex-row gap-4 ">
        {isAdminPrincipal && !canEdit && (
          <Button
            type="button"
            rounded="xl"
            border
            disabled={!isAdminPrincipal}
            onClick={() => {
              setCanEdit(!canEdit);
            }}
            classes="w-full md:w-[176px] h-[52px] border-[#1A56DB] cursor-pointer"
          >
            <div className="flex gap-2 text-[#1A56DB]">
              <p className="font-bold">Editar</p>
            </div>
          </Button>
        )}
        {canEdit && (
          <Button
            type="button"
            rounded="xl"
            border
            disabled={updateUserDataAdmin.loading || !isAdminPrincipal}
            onClick={() => {
              setCanEdit(false);
            }}
            classes="w-full md:w-[176px] h-[52px] border-[#1A56DB] cursor-pointer"
          >
            <div className="flex gap-2 text-[#1A56DB]">
              <p className="font-bold">Cancelar</p>
            </div>
          </Button>
        )}
        {canEdit && (
          <Button
            type="button"
            rounded="xl"
            border
            disabled={updateUserDataAdmin.loading || !isAdminPrincipal}
            onClick={() => handleSubmit(onSubmit)()}
            classes="w-full md:w-[176px] h-[52px] bg-[#1A56DB] cursor-pointer"
          >
            <div className="flex gap-2 text-white">
              <p className="font-bold">Guardar cambios</p>
            </div>
          </Button>
        )}
      </div>

      <ModalChangeSuccess
        isOpen={isOpenModalSuccess}
        onClose={() => resetView()}
        onOk={() => {
          resetView();
        }}
      />
      <ModalApproveChange
        isLoading={updateUserDataAdmin.loading}
        isOpen={isOpenModalApproveChange}
        onClose={() => setIsOpenModalApproveChange(false)}
        onOk={() => {
          setIsOpenModalApproveChange(false);
          handleUpdateUser();
        }}
      />
    </div>
  );
}
