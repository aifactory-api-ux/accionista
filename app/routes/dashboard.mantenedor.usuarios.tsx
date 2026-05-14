import {
  IconCircleX,
  IconEdit,
  IconFileExport,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetAllUsers, useGetUsers, useUpdateUser } from "~/api/Users.api";
import Button from "~/UI/atoms/Button/Button";
import SimpleDatePicker from "~/UI/atoms/DatePicker/DatePicket";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import BasicTable from "~/UI/organisms/Tables/BasicTable";
import { onChangeRutFormat } from "~/utils";
import * as XLSX from "xlsx";
import saveAs from "file-saver";
import { InfoBox, Pagination } from "~/UI/molecules";
import { AuthContext } from "~/contexts/ContextAuth";
import { useNavigate, useSearchParams } from "@remix-run/react";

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

const ModalConfirmDeleteDividend = ({
  isOpen,
  onClose,
  onOk,
  isLoading,
  isDeleted = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOk: () => void;
  isLoading: boolean;
  isDeleted?: boolean;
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
        {isDeleted ? (
          <div>
            <h1 className="text-2xl text-t-primary text-center font-[700] ">
              Eliminación exitosa
            </h1>
          </div>
        ) : (
          <div>
            <p className="text-base text-t-secondary text-center mt-[8px]">
              ¿Esta usted seguro que desea eliminar este registro?
            </p>
          </div>
        )}

        <div className="flex   mt-6 gap-4 justify-center">
          {!isDeleted && (
            <Button
              disabled={isLoading}
              onClick={onClose}
              classes="h-[42px] max-w-[101px] bg-white border border-s-primary text-s-primary hover:bg-s-primary hover:text-white w-full rounded-2xl cursor-pointer"
            >
              Cancelar
            </Button>
          )}
          <Button
            disabled={isLoading}
            isLoading={isLoading}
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
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm();
  const [userId, setUserId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isOpenModalConfirmDelete, setIsOpenModalConfirmDelete] =
    useState(false);
  const getUsers = useGetUsers();
  const getAllUsersForExport = useGetAllUsers();
  const updateUser = useUpdateUser();
  const hasDate = watch("has");
  const fromDate = watch("des");
  const rut = watch("rut");

  const params = useSearchParams();
  const rutParam = params[0].get("rut") ?? null;
  const status = params[0].get("status") ?? null;
  const des = params[0].get("des") ?? null;
  const has = params[0].get("has") ?? null;
  const pageParam = params[0].get("page") ?? null;

  const [currentFilters, setCurrentFilters] = useState<{
    rut: string;
    status: string;
    des: string;
    has: string;
    page: number;
  }>();
  const navigate = useNavigate();

  const { currentUser } = useContext(AuthContext);

  const handleClickDelete = (userId: string) => {
    setUserId(userId);
    setIsOpenModalConfirmDelete(true);
  };

  const handleConfirmClickDelete = () => {
    if (isDeleted) {
      updateUser.reset();
      setIsOpenModalConfirmDelete(false);
      getUsers.execute({
        params: {
          ...currentFilters,
        },
      });
    } else {
      updateUser.execute({
        data: {
          id: userId,
          status: "archived",
        },
      });
    }
  };

  const searchRutFormat = (value: string) => {
    if (!value && value !== "") return value;

    const hasHyphen = value.indexOf("-") !== -1;

    if (hasHyphen) {
      const parts = value.split("-", 2);
      let left = parts[0].replace(/\D/g, "").slice(0, 12);
      const right = (parts[1] || "").replace(/[^0-9kK]/g, "").slice(0, 1);

      left = left.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

      if (right.length === 0) return left + "-";

      return left + "-" + right.toUpperCase();
    }

    const digits = value.replace(/\D/g, "").slice(0, 12);
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const isDeleted = updateUser.success && updateUser.isConsulted;
  const isAdminPrincipal = currentUser.user?.principal;

  const tableColumns = [
    {
      head: "Rut accionista",
      width: "12.5%",
      key: "rut",
    },
    {
      head: "Nombre accionista",
      key: "name",
      width: "12.5%",
    },
    {
      head: "Rut Apoderado",
      key: "rut2",
      width: "12.5%",
    },
    {
      head: "Nombre apoderado",
      key: "nameAccionista",
      width: "12.5%",
    },
    {
      head: "Fecha creación",
      key: "",
      width: "12.5%",
      centered: true,
      render: (row: any) => (
        <div
          title={row.createdAt}
          className="text-ellipsis overflow-hidden whitespace-nowrap  w-max m-auto"
        >
          {dayjs(row.createdAt).format("DD/MM/YYYY")}
        </div>
      ),
    },
    {
      head: "Tipo de usuario",
      key: "role",
      centered: true,
      width: "15%",
      render: (row) => {
        return (
          <div
            className={`capitalize w-min m-auto h-[25px] rounded-lg px-[12px] py-[2px] text-center text-sm ${
              row.role === "Accionistas"
                ? "bg-[#EDEBFE] text-[#5521B5]"
                : row.role === "Corredor"
                ? "bg-[#E1EFFE] text-[#1E429F]"
                : "bg-[#FDF6B2] text-[#723B13]"
            }`}
          >
            {row.role === "Accionistas"
              ? "Accionista"
              : row.role === "Corredor"
              ? "Apoderado"
              : "Administrador"}
          </div>
        );
      },
    },
    {
      head: "Estado",
      key: "status",
      width: "10%",
      centered: true,
      render: (row) => {
        if (row.status === "active") {
          return (
            <div className="bg-[#DEF7EC] text-[#046C4E] w-min py-[2px] px-[14.5px] rounded-md  mx-auto">
              Activo
            </div>
          );
        }
        return (
          <div className="bg-[#FDE8E8] text-[#9B1C1C] w-min py-[2px] px-[14.5px] rounded-md   mx-auto">
            Inactivo
          </div>
        );
      },
    },
    {
      head: "Opciones",
      key: "",
      width: "12.5%",
      centered: true,
      render: (row) => {
        const isAdmin = row.role == "Administrator";
        const isDisabledButton =
          isAdminPrincipal && isAdmin
            ? !(isAdminPrincipal && isAdmin)
            : isAdmin;

        const filters = currentFilters
          ? Object.entries(currentFilters)
              .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
              .join("&")
          : "";

        return (
          <div className="flex gap-2 items-center justify-around w-full">
            <Button
              disabled={isDisabledButton}
              classes={`w-[24px] h-[24px] !p-0 ${
                isDisabledButton
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer"
              }`}
              href={`/dashboard/mantenedor/editando-usuario?id=${row?.id}&${filters}`}
            >
              <IconEdit color="#134A80" size={24} />
            </Button>
            <Button
              disabled={isDisabledButton}
              onClick={() => handleClickDelete(row?.id)}
              classes={`w-[24px] h-[24px] !p-0 ${
                isDisabledButton
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer"
              } `}
            >
              <IconTrash color="#134A80" size={24} />
            </Button>
          </div>
        );
      },
    },
  ];

  const [dataTable, setDataTable] = useState<{
    columns: {
      head: string;
      key: string;
      width?: string;
      render?: (row: any) => JSX.Element | string | number | null | undefined;
    }[];
    rows: {
      rut: string;
      rut2: string;
      name: string;
      serie: string;
      role: string;
      status: string;
      nameAccionista: string;
      createdAt: string;
    }[];
  }>({
    columns: tableColumns,
    rows: [],
  });

  const onSubmit = (data: any) => {
    const isExistRutFilter = data.rut && data.rut.length > 0;
    const rut = searchRutFormat(data.rut).replace(/\./g, "");

    getUsers.execute({
      params: {
        rut,
        status: data.status,
        page: data.page || 1,
        limit: 10,
        des: isExistRutFilter ? null : dayjs(data.des).format("YYYY-MM-DD"),
        has: isExistRutFilter ? null : dayjs(data.has).format("YYYY-MM-DD"),
      },
    });

    setCurrentFilters({
      rut: data.rut,
      status: data.status,
      des: dayjs(data.des).format("YYYY-MM-DD"),
      has: dayjs(data.has).format("YYYY-MM-DD"),
      page: data.page || "1",
    });
    navigate(
      `?${new URLSearchParams({
        rut: data.rut,
        status: data.status,
        page: data.page || "1",
        des: isExistRutFilter ? "" : dayjs(data.des).format("YYYY-MM-DD"),
        has: isExistRutFilter ? "" : dayjs(data.has).format("YYYY-MM-DD"),
      }).toString()}`,
    ),
      { replace: true };
  };

  const exportToExcel = () => {
    getAllUsersForExport.execute({
      params: {
        ...currentFilters,
        limit: 1000,
        page: 1,
      },
    });
  };

  useEffect(() => {
    if (getAllUsersForExport.data && !getAllUsersForExport.loading) {
      const data = getAllUsersForExport.data?.users.map((item: any) => {
        const isApoderado = !!item?.rut2;

        return {
          "RUT ACCIONISTA": isApoderado
            ? onChangeRutFormat(item.rut2, 12)
            : onChangeRutFormat(item.rut, 12),
          "NOMBRE ACCIONISTA": isApoderado ? item.nameAccionista : item.name,
          "RUT APODERADO": isApoderado
            ? onChangeRutFormat(item.rut, 12)
            : onChangeRutFormat(item.rut2, 12),
          "NOMBRE APODERADO": isApoderado ? item.name : item.nameAccionista,
          "FECHA CREACIÓN": dayjs(item.createdAt).format("DD-MM-YYYY"),
          "TIPO DE USUARIO":
            item.role === "Accionistas"
              ? "Accionista"
              : item.role === "Corredor"
              ? "Apoderado"
              : "Administrador",
          ESTADO: statusOptions.find((status) => status.cod === item.status)
            ?.val,
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(data); // data = [{col1:"a", col2:"b"}, ...]
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Datos");
      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });
      const blob = new Blob([excelBuffer], {
        type: "application/octet-stream",
      });
      saveAs(blob, "Mantenedor usuarios.xlsx");
    }

    return () => {
      getAllUsersForExport.reset();
    };
  }, [getAllUsersForExport.data, getAllUsersForExport.loading]);

  useEffect(() => {
    if (getUsers?.data?.users) {
      setDataTable({
        ...dataTable,
        rows: getUsers?.data?.users?.map((data) => {
          const isApoderado = !!data?.rut2;
          return {
            id: data.id,
            rut: isApoderado
              ? onChangeRutFormat(data.rut2, 12)
              : onChangeRutFormat(data.rut, 12),
            rut2: isApoderado
              ? onChangeRutFormat(data.rut, 12)
              : onChangeRutFormat(data.rut2, 12),
            name: isApoderado ? data.nameAccionista : data.name,
            role: data.role,
            status: data.status,
            nameAccionista: isApoderado ? data.name : data.nameAccionista,
            createdAt: data.createdAt,
          };
        }),
      });
    }
  }, [getUsers.data]);

  useEffect(() => {
    setDataTable({
      ...dataTable,
      columns: tableColumns,
    });
  }, [isAdminPrincipal, currentFilters, currentPage]);

  useEffect(() => {
    if (rutParam || status || des || has || pageParam) {
      setValue("rut", rutParam ?? "");
      setValue("status", status ?? "");
      setValue("des", des ? dayjs(des).toDate() : null);
      setValue("has", has ? dayjs(has).toDate() : null);
      setCurrentPage(Number(pageParam ?? 1));
      onSubmit({
        rut: rutParam ?? "",
        status: status ?? "",
        des: des ? dayjs(des).toDate() : null,
        has: has ? dayjs(has).toDate() : null,
        page: pageParam ?? "1",
      });
    }
  }, [rutParam, status, des, has, pageParam]);

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        Mantenedor de usuarios
      </h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-[32px] grid grid-cols-1  lg:grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr] gap-[32px] items-end justify-start"
      >
        <SimpleSelect
          defaultValue="Seleccionar estado"
          options={statusOptions}
          classes="col-span-1 md:col-span-4"
          title="Estado"
          hasError={errors.status}
          floatError
          {...register("status")}
        />
        <SimpleDatePicker
          defaultValue="dd/mm/aaaa"
          classes="col-span-1"
          title="Fecha de creación desde"
          floatError
          value={fromDate}
          hasError={errors.des}
          onSelect={(date) => {
            setValue("des", date);
          }}
          {...register("des", {
            required: rut ? false : "Este campo es requerido",
          })}
        />
        <SimpleDatePicker
          defaultValue="dd/mm/aaaa"
          classes="col-span-1"
          title="Fecha de creación hasta"
          floatError
          value={hasDate}
          minDate={fromDate}
          hasError={errors.has}
          onSelect={(date) => {
            setValue("has", date);
          }}
          {...register("has", {
            required: rut ? false : "Este campo es requerido",
          })}
        />
        <SimpleInput
          classes="col-span-5"
          title="Rut Accionista o Apoderado"
          placeholder="00.000.000-0"
          hasError={errors.rut}
          floatHint
          {...register("rut", {
            onChange: (e) => {
              e.target.value = searchRutFormat(e.target.value);
            },
          })}
        />
        <Button
          type="submit"
          rounded="xl"
          border
          classes="w-full h-[52px] border-[#1A56DB] cursor-pointer"
        >
          <div className="flex gap-2 text-[#1A56DB]">
            <p className="font-bold">Buscar</p>
            <IconSearch size={24} />
          </div>
        </Button>
      </form>
      {isAdminPrincipal && (
        <Button
          href="/dashboard/mantenedor/crear-usuario-admin"
          classes="h-[42px] bg-s-primary text-white w-max mt-[32px] rounded-md cursor-pointer"
        >
          Crear usuario administrador
        </Button>
      )}
      {getUsers.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {!getUsers.loading && !!getUsers?.data?.users?.length && (
        <div className="mt-[32px]">
          <BasicTable minW={"1050px"} data={dataTable} tagCol={0} />
        </div>
      )}
      {!getUsers?.data?.users.length &&
        !getUsers.loading &&
        getUsers.isConsulted && (
          <div className="mt-4">
            <InfoBox
              title="Mantenedor de usuarios"
              message="No se encontraron resultados"
            />
          </div>
        )}

      {!getUsers.loading && !!getUsers?.data?.users?.length && (
        <Pagination
          pages={getUsers?.data?.pagination?.totalPages}
          onChangePage={(page) => {
            setCurrentPage(page);

            getUsers.execute({
              params: {
                ...currentFilters,
                limit: 10,
                page: page,
              },
            });

            navigate(
              `?${new URLSearchParams({
                ...currentFilters,
                page: page.toString(),
              }).toString()}`,
            ),
              { replace: true };
          }}
          currentPage={currentPage}
          className="mt-auto"
        />
      )}
      {!getUsers.loading && !!getUsers?.data?.users?.length && (
        <div className="w-full flex justify-end mt-[32px] md:mt-[16px]">
          <Button
            onClick={exportToExcel}
            isLoading={getAllUsersForExport.loading}
            rounded="xl"
            border
            classes="h-[48px] border-[#1A56DB] w-full md:max-w-[242px] cursor-pointer "
          >
            <div className="flex gap-2 text-[#1A56DB]">
              <p className="font-bold">{"Exportar Excel"}</p>

              <IconFileExport size={24} />
            </div>
          </Button>
        </div>
      )}
      <ModalConfirmDeleteDividend
        isOpen={isOpenModalConfirmDelete}
        onClose={() => setIsOpenModalConfirmDelete(false)}
        onOk={handleConfirmClickDelete}
        isLoading={updateUser.loading}
        isDeleted={isDeleted}
      />
    </div>
  );
}
