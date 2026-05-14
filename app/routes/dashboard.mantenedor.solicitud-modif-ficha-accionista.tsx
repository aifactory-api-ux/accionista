import { useLocation, useNavigate } from "@remix-run/react";
import { IconEye, IconFileExport, IconSearch } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useGetRequestChanges,
  useGetRequestChangesForExport,
} from "~/api/Users.api";
import * as XLSX from "xlsx";
import saveAs from "file-saver";

import Button from "~/UI/atoms/Button/Button";
import SimpleDatePicker from "~/UI/atoms/DatePicker/DatePicket";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox, Pagination } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";
import { onChangeRutFormat } from "~/utils";

import dayjsUtc from "dayjs/plugin/utc";
dayjs.extend(dayjsUtc);

const statusOptions = [
  {
    cod: "all",
    val: "Todos los estados",
  },
  {
    val: "Pendiente",
    cod: "pending",
    color: "#FDF6B2",
    textColor: "#723B13",
  },
  {
    val: "En Espera de Información",
    cod: "waiting",
    color: "#1E429F",
    textColor: "#FFFFFF",
  },
  {
    val: "Aprobado",
    cod: "approved",
    color: "#2ECDA7",
    textColor: "#FFFFFF",
  },
  /*   {
    val: "Rechazado",
    cod: "rejected",
    color: "#E35169",
    textColor: "#FFFFFF",
  }, */
  {
    val: "Rechazado",
    cod: "reject",
    color: "#E35169",
    textColor: "#FFFFFF",
  },
];

const typeUserOptions = [
  {
    cod: "all",
    val: "Todos los usuarios",
  },
  {
    cod: "accionistas",
    val: "Accionista",
  },
  {
    cod: "corredor",
    val: "Apoderado",
  },
];

export default function App() {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm();
  const getUserRequestChanges = useGetRequestChanges();
  const getRequestChangesForExport = useGetRequestChangesForExport();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const status = params.get("status");
  const type = params.get("type");
  const des = params.get("des");
  const has = params.get("has");
  const page = params.get("page");

  const [currentPayload, setCurrentPayload] = useState<{
    status?: string;
    type?: string;
    des?: string;
    has?: string;
    page?: string;
  }>();
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
  });

  const columns = [
    {
      head: "Número de Solicitud",
      key: "id",
      width: "11.1111111111%",
    },
    {
      head: "Rut Accionista",
      key: "rutAccionista",
      width: "11.1111111111%",
    },
    {
      head: "Nombre accionista",
      key: "nameAccionista",
      width: "11.1111111111%",
      render: (row: any) => (
        <div
          title={row.nameAccionista}
          className="text-ellipsis overflow-hidden whitespace-nowrap"
        >
          {row.nameAccionista}
        </div>
      ),
    },
    {
      head: "Rut Apoderado",
      key: "rutApoderado",
      width: "11.1111111111%",
      render: (row: any) => (
        <div
          title={row.rutApoderado}
          className={!row.rutApoderado ? "text-center" : ""}
        >
          {row.rutApoderado || "-"}
        </div>
      ),
    },
    {
      head: "Nombre Apoderado",
      key: "nameApoderado",
      width: "11.1111111111%",
      render: (row: any) => (
        <div
          title={row.nameApoderado}
          className={
            row.nameApoderado === "-"
              ? "text-center"
              : "text-ellipsis overflow-hidden whitespace-nowrap"
          }
        >
          {row.nameApoderado}
        </div>
      ),
    },
    {
      head: "Fecha solicitud",
      key: "createdAt",
      width: "11.1111111111%",
      render: (row: any) => {
        return <div className="w-max m-auto">{row.createdAt}</div>;
      },
    },
    {
      head: "Tipo de Usuario",
      key: "tipoDeUsuario",
      width: "11.1111111111%",
    },
    {
      head: "Estado de solicitud",
      key: "status",
      width: "11.1111111111%",
      render: (row: any) => {
        const status = statusOptions.find((item) => item.cod === row.status);
        return (
          <div
            className="text-center rounded-md font-[500]"
            style={{
              backgroundColor: status?.color,
              color: status?.textColor ?? "#000",
              padding: "4px 8px",
              borderRadius: "4px",
            }}
          >
            {status?.val}
          </div>
        );
      },
    },
    {
      head: "Opciones",
      key: "",
      width: "11.1111111111%",
      render: (row: any) => {
        return (
          <div className="flex">
            <IconEye
              onClick={() => {
                const currentQueryStrings = new URLSearchParams(
                  location.search,
                );

                navigate(
                  `/dashboard/mantenedor/vizualizando-solicitud-de-modif-datos?id=${
                    row.id
                  }&${currentQueryStrings.toString()}`,
                );
              }}
              size={24}
              className="text-[#134A80] cursor-pointer"
            />
          </div>
        );
      },
    },
  ];

  const exportToExcel = () => {
    getRequestChangesForExport.execute({
      params: {
        page: 1,
        limit: 1000000,
        status: currentPayload?.status ?? undefined,
        type: currentPayload?.type ?? undefined,
        des: currentPayload?.des
          ? dayjs(currentPayload?.des).startOf("day").toISOString()
          : undefined,
        has: currentPayload?.has
          ? dayjs(currentPayload?.has).endOf("day").toISOString()
          : undefined,
      },
      onSuccess: (response: any) => {
        const data = response?.data?.data?.requestChanges.map((item: any) => ({
          "Número de Solicitud": item.id,
          "Rut Accionista": item.rutAccionista
            ? onChangeRutFormat(item.rutAccionista, 12)
            : "-",
          "Nombre Accionista": item.nameAccionista || "-",
          "Rut Apoderado":
            item.rutApoderado === "-"
              ? "- "
              : onChangeRutFormat(item.rutApoderado, 12),

          "Nombre Apoderado": item.nameApoderado || "-",
          "Fecha Solicitud": dayjs.utc(item.createdAt).format("DD-MM-YYYY"),
          "Tipo de Usuario":
            item?.tipoDeUsuario === "Accionistas" ? "Accionista" : "Apoderado",
          Estado: statusOptions.find((status) => status.cod === item.status)
            ?.val,
        }));
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Datos");
        const excelBuffer = XLSX.write(workbook, {
          bookType: "xlsx",
          type: "array",
        });
        const blob = new Blob([excelBuffer], {
          type: "application/octet-stream",
        });
        saveAs(blob, "Solicitud modificación ficha.xlsx");
      },
    });
  };

  const setCurrentPayloadInUrl = (payload: {
    status?: string;
    type: string;
    des?: string;
    has?: string;
    page?: string;
    totalPages?: string;
  }) => {
    const params = new URLSearchParams();
    if (payload.status) params.set("status", payload.status);
    if (payload.type) params.set("type", payload.type);
    if (payload.des) params.set("des", payload.des);
    if (payload.has) params.set("has", payload.has);
    if (payload.page) params.set("page", payload.page);
    if (payload.totalPages) params.set("totalPages", payload.totalPages);
    navigate(
      `/dashboard/mantenedor/solicitud-modif-ficha-accionista?${params}`,
    );
  };

  const [dataTable, setDataTable] = useState({
    columns: [] as {
      head: string;
      key: string;
      width?: string;
      render?: (row: any) => JSX.Element | string | number | null | undefined;
    }[],
    rows: [] as {
      empresa: string;
      regComp: number;
      regDcv: number;
      canAcc: number;
    }[],
  });

  const hasDate = watch("has");
  const fromDate = watch("des");

  const onSubmit = (data: any) => {
    setCurrentPayload({
      status: data.status === "all" ? undefined : data.status,
      type: data.type === "all" ? undefined : data.type,
      des: data.des ? dayjs(data.des).startOf("day").toISOString() : undefined,
      has: data.has ? dayjs(data.has).endOf("day").toISOString() : undefined,
    });
    setCurrentPayloadInUrl({
      status: data.status === "all" ? "" : data.status,
      type: data.type === "all" ? "" : data.type,
      des: data.des ? dayjs(data.des).format("YYYY-MM-DD") : undefined,
      has: data.has ? dayjs(data.has).format("YYYY-MM-DD") : undefined,
      page: "1",
    });
    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));

    getUserRequestChanges.execute({
      params: {
        page: 1,
        limit: 10,
        status: data.status === "all" ? undefined : data.status,
        type: data.type === "all" ? undefined : data.type,
        des: data.des ? dayjs(data.des).format("YYYY-MM-DD") : undefined,
        has: data.has ? dayjs(data.has).format("YYYY-MM-DD") : undefined,
      },
    });
  };

  useEffect(() => {
    const dataTable = {
      columns: columns,
      rows:
        getUserRequestChanges.data?.requestChanges.map((item: any) => ({
          id: item.id,
          rutAccionista: item.rutAccionista
            ? onChangeRutFormat(item.rutAccionista, 12)
            : "-",
          nameAccionista: item.nameAccionista ? item.nameAccionista : "-",
          nameApoderado: item.nameApoderado ? item.nameApoderado : "-",
          createdAt: item.createdAt
            ? dayjs.utc(item.createdAt).format("DD-MM-YYYY")
            : "-",
          status: item.status ? item.status : "-",
          tipoDeUsuario:
            item?.tipoDeUsuario === "Accionistas" ? "Accionista" : "Apoderado",
          rutApoderado: item.rutApoderado
            ? onChangeRutFormat(item.rutApoderado, 12)
            : undefined,
        })) || [],
    };
    setPagination((prev) => ({
      ...prev,
      page: getUserRequestChanges.data?.pagination?.currentPage || 1,
      totalPages: getUserRequestChanges.data?.pagination?.totalPages || 1,
    }));
    setDataTable(dataTable);
  }, [currentPayload?.type, getUserRequestChanges.data]);

  useEffect(() => {
    if (status || type || des || has || page) {
      const payload = {
        status: status || undefined,
        type: type,
        des: des ? dayjs(des).startOf("day").toISOString() : undefined,
        has: has ? dayjs(has).endOf("day").toISOString() : undefined,
        page: page || undefined,
      };
      setCurrentPayload(payload);

      reset({
        status: des && !status ? "all" : status,
        type: des && !type ? "all" : type,
        des: des ? dayjs(des).format("YYYY-MM-DD") : "",
        has: has ? dayjs(has).format("YYYY-MM-DD") : "",
      });
      getUserRequestChanges.execute({
        params: {
          page: parseInt(page || "1", 10) || 1,
          limit: 10,
          status: status || undefined,
          type: type,
          des: des ? dayjs(des).startOf("day").toISOString() : undefined,
          has: has ? dayjs(has).endOf("day").toISOString() : undefined,
        },
      });
    }
  }, []);

  const handlePagination = (page: number) => {
    setPagination((prev) => ({
      ...prev,
      page,
    }));
    setCurrentPayload({
      status: currentPayload?.status ?? undefined,
      type: currentPayload?.type ?? undefined,
      des: currentPayload?.des
        ? dayjs(currentPayload?.des).startOf("day").toISOString()
        : undefined,
      has: currentPayload?.has
        ? dayjs(currentPayload?.has).endOf("day").toISOString()
        : undefined,
      page: page.toString(),
    });
    getUserRequestChanges.execute({
      params: {
        page,
        limit: 10,
        status: currentPayload?.status ?? undefined,
        type: currentPayload?.type ?? undefined,
        des: currentPayload?.des
          ? dayjs(currentPayload?.des).startOf("day").toISOString()
          : undefined,
        has: currentPayload?.has
          ? dayjs(currentPayload?.has).endOf("day").toISOString()
          : undefined,
      },
    });
    setCurrentPayloadInUrl({
      status: currentPayload?.status ?? "",
      type: currentPayload?.type ?? "",
      des: currentPayload?.des
        ? dayjs(currentPayload?.des).format("YYYY-MM-DD")
        : "",
      has: currentPayload?.has
        ? dayjs(currentPayload?.has).format("YYYY-MM-DD")
        : "",
      page: page.toString(),
    });
  };

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="px-[20px] md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Solicitud modificación ficha
      </h1>
      <form
        className="grid grid-cols-1  lg:grid-cols-[2fr_1fr_1fr_1fr_116px] gap-[32px] mt-[54px] items-end justify-start"
        onSubmit={handleSubmit(onSubmit)}
      >
        <SimpleSelect
          options={statusOptions}
          classes="w-full"
          hasError={errors.status}
          defaultValue="Seleccionar estado"
          value={watch("status")}
          title="Estado de modificación"
          floatError
          {...register("status", {})}
        />
        <SimpleSelect
          options={typeUserOptions}
          classes="w-full"
          hasError={errors.type}
          defaultValue="Seleccionar tipo de usuario"
          value={watch("type")}
          title="Tipo de usuario"
          floatError
          {...register("type", {})}
        />

        <SimpleDatePicker
          defaultValue="dd/mm/aaaa"
          classes="w-full"
          title="Desde"
          floatError
          value={fromDate}
          hasError={errors.des}
          onSelect={(date) => {
            setValue("des", date);
            if (hasDate && dayjs(date).isAfter(dayjs(hasDate))) {
              setValue("has", null);
            }
          }}
          {...register("des", { required: "Este campo es requerido" })}
        />

        <SimpleDatePicker
          defaultValue="dd/mm/aaaa"
          classes="w-full"
          title="Hasta"
          floatError
          value={hasDate}
          hasError={errors.has}
          minDate={fromDate}
          onSelect={(date) => {
            setValue("has", date);
          }}
          {...register("has", { required: "Este campo es requerido" })}
        />
        <Button
          type="submit"
          rounded="xl"
          border
          classes={`h-[52px] border-[#1A56DB] md:max-w-[116px] cursor-pointer`}
        >
          <div className="flex gap-2 text-[#1A56DB]">
            <p className="font-bold">Buscar</p>
            <IconSearch size={24} />
          </div>
        </Button>
      </form>

      {getUserRequestChanges.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {getUserRequestChanges?.isConsulted &&
        !getUserRequestChanges.loading &&
        !getUserRequestChanges.data?.requestChanges?.length && (
          <InfoBox
            title="Solicitud modificación ficha"
            type="error"
            message="No se encontraron resultados"
            className="mt-4"
          />
        )}
      {getUserRequestChanges?.isConsulted &&
        !getUserRequestChanges.loading &&
        !!getUserRequestChanges.data?.requestChanges?.length && (
          <>
            <BasicTable classes="mt-8" minW={"1200px"} data={dataTable} />
            <Pagination
              currentPage={pagination.page}
              pages={Math.ceil(pagination.totalPages)}
              onChangePage={handlePagination}
              className="mt-8"
            />
          </>
        )}
      {getUserRequestChanges?.isConsulted &&
        !getUserRequestChanges.loading &&
        !!getUserRequestChanges.data?.requestChanges?.length && (
          <div className="w-full flex justify-end mt-[32px] md:mt-[16px]">
            <Button
              onClick={exportToExcel}
              isLoading={getRequestChangesForExport.loading}
              disabled={getRequestChangesForExport.loading}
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
    </div>
  );
}
