import { useNavigate, useSearchParams } from "@remix-run/react";
import { IconCircleX } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetUserById, useUpdateUser } from "~/api/Users.api";
import { AuthContext } from "~/contexts/ContextAuth";
import Button from "~/UI/atoms/Button/Button";

import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { ModalShowError } from "~/UI/organisms/ModalShowError";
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

const roleOptions = [
  {
    cod: "accionista",
    val: "Accionista",
  },
  {
    cod: "corredor",
    val: "Apoderado",
  },
  {
    cod: "administrador",
    val: "Administrador",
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

export default function App() {
  const { register, handleSubmit, reset } = useForm();

  const [isOpenModalSuccess, setIsOpenModalSuccess] = useState(false);
  const navigate = useNavigate();
  const getUserById = useGetUserById();
  const updateUser = useUpdateUser();
  const params = useSearchParams();
  const userId = params[0].get("id") ?? null;
  const rut = params[0].get("rut") ?? null;
  const status = params[0].get("status") ?? null;
  const des = params[0].get("des") ?? null;
  const has = params[0].get("has") ?? null;
  const pageParam = params[0].get("page") ?? null;

  const currentFilters: Record<string, string> = {
    ...(rut ? { rut } : {}),
    ...(status ? { status } : {}),
    ...(des ? { des } : {}),
    ...(has ? { has } : {}),
    ...(pageParam ? { page: pageParam } : {}),
  };
  const { currentUser } = useContext(AuthContext);
  const [hasError, setHasError] = useState(false);
  const onSubmit = (data: any) => {
    updateUser.execute({
      data: {
        role: data.role,
        id: getUserById.data.id,
        status: data.status,
      },
      onSuccess: () => {
        setIsOpenModalSuccess(true);
      },
      onError: () => {
        setHasError(true);
      },
    });
  };

  const resetView = () => {
    setIsOpenModalSuccess(false);
    navigate(
      `/dashboard/mantenedor/usuarios?${new URLSearchParams(
        currentFilters
      ).toString()}`
    );
    updateUser.reset();
    getUserById.reset();
  };

  const isAdminPrincipal = currentUser.user?.principal;

  useEffect(() => {
    if (userId) {
      getUserById.execute({
        params: {
          id: userId,
        },
      });
    }
  }, [userId]);

  useEffect(() => {
    if (getUserById.data) {
      const isApoderado = getUserById.data.role === "Corredor";
      reset({
        rut: onChangeRutFormat(getUserById?.data?.rut ?? "", 10),
        rut2: onChangeRutFormat(getUserById?.data?.rut2 ?? "", 10),
        name: isApoderado ? getUserById?.data?.name2 : getUserById?.data?.name,
        name2: isApoderado ? getUserById?.data?.name : getUserById?.data?.name2,
        email: getUserById?.data?.email,
        status: getUserById?.data?.status,
        role:
          getUserById?.data?.role === "Accionistas"
            ? "accionista"
            : getUserById?.data?.role === "Administrator"
            ? "administrador"
            : "corredor",
        createdAt: getUserById?.data?.createdAt
          ? dayjs(getUserById?.data?.createdAt).format("DD/MM/YYYY")
          : "",
        updatedAt: getUserById?.data?.updatedAt
          ? dayjs(getUserById?.data?.updatedAt).format("DD/MM/YYYY")
          : "",
      });
    }
  }, [getUserById.data]);

  const isApoderado = getUserById.data?.role === "Corredor";

  const isAdmin = getUserById?.data?.role === "Administrator";
  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        Editando un usuario
      </h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-[32px] grid grid-cols-1  lg:grid-cols-[1fr_1fr_1fr] gap-[32px] items-end justify-start"
      >
        <SimpleInput
          classes="col-span-1"
          title={`RUT ${isAdmin ? "administrador" : "accionista"}`}
          placeholder="00.000.000-0"
          disabled
          floatHint
          {...register("rut", {
            onChange: (e) => {
              e.target.value = onChangeRutFormat(e.target.value, 10);
            },
          })}
        />
        <SimpleInput
          classes="col-span-1"
          title={`Nombre ${isAdmin ? "administrador" : "accionista"}`}
          disabled
          floatHint
          {...register("name")}
        />

        {isApoderado ? (
          <>
            <SimpleInput
              classes="col-span-1"
              title="RUT apoderado"
              placeholder="00000000-0"
              disabled
              floatHint
              {...register("rut2")}
            />
            <SimpleInput
              classes="col-span-1"
              title="Nombre apoderado"
              disabled
              floatHint
              {...register("name2")}
            />
          </>
        ) : (
          <SimpleInput
            classes="col-span-1"
            title="Correo Electrónico"
            disabled
            floatHint
            {...register("email")}
          />
        )}

        <SimpleSelect
          defaultValue=""
          options={
            statusOptions.map((option) => ({
              cod: option.cod,
              val: option.val,
              disabled: option.cod === "administrator" && !isAdminPrincipal,
            })) || []
          }
          classes="col-span-1"
          title="Estado"
          floatError
          value={getUserById?.data?.status || ""}
          {...register("status")}
        />

        <SimpleSelect
          defaultValue=""
          options={roleOptions}
          classes="col-span-1"
          title="Tipo de usuario"
          floatError
          value={getUserById?.data?.role || ""}
          {...register("role")}
        />

        <SimpleInput
          classes="col-span-1"
          title="Fecha de creación"
          disabled
          floatHint
          {...register("createdAt")}
        />
        <SimpleInput
          classes="col-span-1"
          title="Fecha ultima modificación"
          disabled
          floatHint
          {...register("updatedAt")}
        />
        <div className="flex mt-[32px] gap-4 justify-start col-span-1">
          <div className="w-full md:w-[10%] min-w-[116px] ">
            <Button
              type="button"
              rounded="xl"
              border
              disabled={updateUser.loading}
              onClick={() => {
                getUserById.reset();
                updateUser.reset();
                navigate(
                  `/dashboard/mantenedor/usuarios?${new URLSearchParams(
                    currentFilters
                  ).toString()}`
                );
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
            isLoading={updateUser.loading}
            disabled={updateUser.loading}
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
        onClose={() => setHasError(false)}
        title="Ha ocurrido un error al editar el usuario"
        message=""
      />
    </div>
  );
}
