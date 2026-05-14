import { IconFileExport, IconSearch } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetAdminReports, useGetAllAdminReports } from "~/api/Users.api";
import Button from "~/UI/atoms/Button/Button";
import SimpleDatePicker from "~/UI/atoms/DatePicker/DatePicket";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import BasicTable from "~/UI/organisms/Tables/BasicTable";
import { onChangeRutFormat } from "~/utils";
import * as XLSX from "xlsx";
import saveAs from "file-saver";
import { InfoBox, Pagination } from "~/UI/molecules";
import dayjsUtc from "dayjs/plugin/utc";
dayjs.extend(dayjsUtc);
const reportTypeOptions = [
  {
    cod: "acceso",
    val: "Acceso",
  },
  {
    cod: "bitacora",
    val: "Bitácora",
  },
];

const statusOptions = [
  {
    cod: "all",
    val: "Todos",
  },
  {
    cod: "exitoso",
    val: "Exitoso",
  },
  {
    cod: "fallido",
    val: "Fallido",
  },
];

export default function App() {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    mode: "all",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const getAdminReports = useGetAdminReports();
  const getAllAdminReportsForExport = useGetAllAdminReports();
  const hasDate = watch("has");
  const fromDate = watch("des");
  const [currentFilters, setCurrentFilters] = useState<{
    type: string;
    status: string;
    des: string;
    has: string;
    page?: number;
    limit?: number;
    sort: string;
  }>();

  const reportType = watch("type");

  const accessTableColumns = [
    {
      head: "Fecha de acceso",
      width: "14.28%",
      centered: true,
      render: (row: any) => (
        <div className="text-center w-full">{row.fecha}</div>
      ),
    },
    {
      head: "Hora de acceso",
      width: "14.28%",
      centered: true,
      render: (row: any) => {
        const dateUTC = `${dayjs().format("YYYY-MM-DD")}T${row.hora}`;
        const hour = dayjs.utc(dateUTC).local().format("HH:mm:ss");
        return <div className="text-center w-full">{hour}</div>;
      },
    },
    {
      head: "Rut accionista",
      key: "rutAccionista",
      width: "14.28%",
      centered: true,
    },
    {
      head: "Nombre accionista",
      key: "nameAccionista",
      width: "14.28%",
      centered: true,
    },
    {
      head: "Rut apoderado",
      key: "rutApoderado",
      width: "14.28%",
      centered: true,
    },
    {
      head: "Nombre apoderado",
      key: "nameApoderado",
      width: "14.28%",
      centered: true,
    },
    {
      head: "Validación de acceso",
      key: "status",
      centered: true,
      width: "14.28%",
      render: (row) => {
        if (row.status === "Exitoso") {
          return (
            <div className="bg-[#DEF7EC] text-[#046C4E] w-min py-[2px] px-[14.5px] rounded-md  mx-auto">
              Exitoso
            </div>
          );
        }
        return (
          <div className="bg-[#FDE8E8] text-[#9B1C1C] w-min py-[2px] px-[14.5px] rounded-md   mx-auto">
            Fallido
          </div>
        );
      },
    },
  ];

  const bitacoraTableColumns = [
    {
      head: "Fecha de acceso",
      width: "14.28%",
      centered: true,
      render: (row: any) => (
        <div className="text-center w-full">{row.fecha}</div>
      ),
    },
    {
      head: "Hora de acceso",
      width: "12.28%",
      centered: true,
      render: (row: any) => {
        const dateUTC = `${dayjs().format("YYYY-MM-DD")}T${row.hora}`;
        const hour = dayjs.utc(dateUTC).local().format("HH:mm:ss");
        return <div className="text-center w-full">{hour}</div>;
      },
    },
    {
      head: "Acción",
      key: "accion",
      width: "16.28%",
      centered: true,
      render: (row) => {
        if (row.accion === "acceso_habilitado") {
          return (
            <div className="bg-[#DEF7EC] text-[#046C4E] w-max text-center py-[2px] px-[14.5px] rounded-md  mx-auto">
              Acceso habilitado
            </div>
          );
        }
        if (row.accion === "cuenta_bloqueada_por_administrador") {
          return (
            <div className="bg-[#FDE8E8] text-[#9B1C1C] w-auto text-center py-[2px] px-[14.5px] rounded-md   mx-auto">
              Cuenta bloqueada por administrador
            </div>
          );
        }
        return (
          <div className="bg-[#FDE8E8] text-[#9B1C1C] w-max text-center py-[2px] px-[14.5px] rounded-md   mx-auto">
            Cuenta bloqueada
          </div>
        );
      },
    },
    {
      head: "Rut accionista",
      key: "rutAccionista",
      width: "14.28%",
      centered: true,
    },
    {
      head: "Nombre accionista",
      key: "nameAccionista",
      width: "14.28%",
      centered: true,
    },
    {
      head: "Rut apoderado",
      key: "rutApoderado",
      width: "14.28%",
      centered: true,
    },
    {
      head: "Nombre apoderado",
      key: "nameApoderado",
      width: "14.28%",
      centered: true,
    },
  ];

  const [dataTable, setDataTable] = useState<{
    columns: {
      head: string;
      key: string;
      width?: string;
      render?: (row: any) => JSX.Element | string | number | null | undefined;
    }[];
    rows: {}[];
  }>({
    columns: accessTableColumns,
    rows: [],
  });

  const onSubmit = (data: any) => {
    getAdminReports.execute({
      params: {
        type: data.type,
        status: data.status === "all" ? "" : data.status,
        page: 1,
        limit: 10,
        sort: "-date_created",
        des: dayjs(data.des).format("YYYY-MM-DD"),
        has: dayjs(data.has).format("YYYY-MM-DD"),
      },
    });
    setCurrentFilters({
      type: data.type,
      status: data.status === "all" ? "" : data.status,
      page: 1,
      limit: 10,
      sort: "-date_created",
      des: dayjs(data.des).format("YYYY-MM-DD"),
      has: dayjs(data.has).format("YYYY-MM-DD"),
    });
    setCurrentPage(1);
  };

  const exportToExcel = () => {
    getAllAdminReportsForExport.execute({
      params: {
        ...currentFilters,
        limit: -1,
        page: 1,
      },
    });
  };

  useEffect(() => {
    if (
      getAllAdminReportsForExport.data &&
      !getAllAdminReportsForExport.loading
    ) {
      const data = getAllAdminReportsForExport.data?.reports.map(
        (item: any) => {
          const isApoderado = !!item.rutApoderado;
          const dateUTC = `${dayjs().format("YYYY-MM-DD")}T${item.hora}`;
          const hour = dayjs.utc(dateUTC).local().format("HH:mm:ss");

          const accessColumns = {
            "FECHA DE ACCESO": dayjs(item.fecha).format("DD/MM/YYYY"),
            "HORA DE ACCESO": hour,
            "RUT ACCIONISTA": isApoderado
              ? onChangeRutFormat(item.rutApoderado, 12)
              : onChangeRutFormat(item.rutAccionista, 12),
            "NOMBRE ACCIONISTA": !isApoderado
              ? item.nombre
              : item.nombreAccionista,
            "RUT APODERADO": isApoderado
              ? onChangeRutFormat(item.rutAccionista, 12)
              : "-",
            "NOMBRE APODERADO": isApoderado ? item.nombre : "-",
            "VALIDACIÓN DE ACCESO":
              item.status === "exitoso" ? "Exitoso" : "Fallido",
          };

          const bitacoraColumns = {
            "FECHA DE ACCESO": dayjs(item.fecha).format("DD/MM/YYYY"),
            "HORA DE ACCESO": hour,
            ACCIÓN:
              item.accion === "acceso_habilitado"
                ? "Acceso habilitado"
                : item.accion === "cuenta_bloqueada_por_administrador"
                ? "Cuenta bloqueada por administrador"
                : "Cuenta bloqueada",
            "RUT ACCIONISTA": isApoderado
              ? onChangeRutFormat(item.rutApoderado, 12)
              : onChangeRutFormat(item.rutAccionista, 12),
            "NOMBRE ACCIONISTA": !isApoderado
              ? item.nombre
              : item.nombreAccionista,
            "RUT APODERADO": isApoderado
              ? onChangeRutFormat(item.rutAccionista, 12)
              : onChangeRutFormat(item.rutApoderado, 12),
            "NOMBRE APODERADO": isApoderado
              ? item.nombre
              : item.nombreAccionista,
          };

          return reportType === "acceso" ? accessColumns : bitacoraColumns;
        },
      );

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
      saveAs(
        blob,
        `Reporte administrativo desde ${dayjs(fromDate).format(
          "DD/MM/YYYY",
        )} hasta ${dayjs(hasDate).format("DD/MM/YYYY")}.xlsx`,
      );
    }

    return () => {
      getAllAdminReportsForExport.reset();
    };
  }, [getAllAdminReportsForExport.data, getAllAdminReportsForExport.loading]);

  useEffect(() => {
    if (getAdminReports?.data?.reports) {
      const isBitacora = reportType === "bitacora";
      const rowsAccess = getAdminReports?.data?.reports?.map((data) => {
        const isApoderado = !!data.rutApoderado;
        return {
          accion: data.accion,
          fecha: dayjs(data.fecha).format("DD/MM/YYYY"),
          hora: data.hora,
          rutAccionista: isApoderado
            ? onChangeRutFormat(data.rutApoderado, 12)
            : onChangeRutFormat(data.rutAccionista, 12),
          nameAccionista: !isApoderado ? data.nombre : data.nombreAccionista,
          rutApoderado:
            (isApoderado
              ? onChangeRutFormat(data.rutAccionista, 12)
              : onChangeRutFormat(data.rutApoderado, 12)) || "-",
          nameApoderado:
            (isApoderado ? data.nombre : data.nombreAccionista) || "-",
          status: data.status === "exitoso" ? "Exitoso" : "Fallido",
        };
      });

      const rowBitacora = getAdminReports?.data?.reports?.map((data) => {
        const isApoderado = !!data.rutApoderado;
        return {
          accion: data.accion,
          fecha: dayjs(data.fecha).format("DD/MM/YYYY"),
          hora: data.hora,
          rutAccionista: isApoderado
            ? onChangeRutFormat(data.rutApoderado, 12)
            : onChangeRutFormat(data.rutAccionista, 12),
          nameAccionista: !isApoderado ? data.nombre : data.nombreAccionista,
          rutApoderado: isApoderado
            ? onChangeRutFormat(data.rutAccionista, 12)
            : onChangeRutFormat(data.rutApoderado, 12),
          nameApoderado: isApoderado ? data.nombre : data.nombreAccionista,
          status: data.status === "exitoso" ? "Exitoso" : "Fallido",
        };
      });
      setDataTable({
        columns:
          reportType === "acceso" ? accessTableColumns : bitacoraTableColumns,
        rows: isBitacora ? rowBitacora : rowsAccess,
      });
    }
  }, [getAdminReports.data]);

  useEffect(() => {
    if (reportType !== "acceso") {
      setValue("status", "");
    }
  }, [reportType]);

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        Reporte administrativo
      </h1>
      <p className="mt-4">
        Ingresar filtros de busqueda para revisar reportes de{" "}
        <strong>Acceso o Bitácora.</strong>
      </p>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-[32px] grid grid-cols-1 lg:grid-cols-[1fr_1fr_1fr_1fr_1fr_116px] gap-[32px] items-end justify-start"
      >
        <SimpleSelect
          defaultValue="Seleccionar tipo de reporte"
          options={reportTypeOptions}
          classes={`col-span-1 ${
            reportType === "acceso" ? "md:col-span-2" : "md:col-span-3"
          }`}
          title="Tipo de reporte"
          hasError={errors.type}
          floatError
          {...register("type", {
            required: "Este campo es requerido",
          })}
        />
        {reportType === "acceso" && (
          <SimpleSelect
            defaultValue="Seleccionar estado"
            options={statusOptions}
            classes="col-span-1"
            title="Estado"
            hasError={errors.status}
            floatError
            {...register("status", {
              required:
                reportType === "acceso" ? "Este campo es requerido" : false,
            })}
          />
        )}
        <SimpleDatePicker
          defaultValue="dd/mm/yyyy"
          classes="col-span-1"
          title="Desde"
          floatError
          value={fromDate}
          maxDate={hasDate}
          hasError={errors.des}
          onSelect={(date) => {
            setValue("des", date);
          }}
          {...register("des", { required: "Este campo es requerido" })}
        />
        <SimpleDatePicker
          defaultValue="dd/mm/yyyy"
          classes="col-span-1"
          title="Hasta"
          floatError
          value={hasDate}
          minDate={fromDate}
          hasError={errors.has}
          onSelect={(date) => {
            setValue("has", date);
          }}
          {...register("has", { required: "Este campo es requerido" })}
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
      {!getAdminReports.loading && !!getAdminReports?.data?.reports?.length && (
        <div className="w-full flex  mt-[32px] md:mt-[32px]">
          <Button
            onClick={exportToExcel}
            isLoading={getAllAdminReportsForExport.loading}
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
      {getAdminReports.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {!getAdminReports.loading && !!getAdminReports?.data?.reports?.length && (
        <div className="mt-[32px]">
          <BasicTable minW={"1050px"} data={dataTable} tagCol={0} />
        </div>
      )}
      {!getAdminReports?.data?.reports.length &&
        !getAdminReports.loading &&
        getAdminReports.isConsulted && (
          <div className="mt-4">
            <InfoBox
              title="Reporte administrativo"
              message="No se encontraron resultados"
            />
          </div>
        )}

      {!getAdminReports.loading && !!getAdminReports?.data?.reports?.length && (
        <Pagination
          pages={getAdminReports?.data?.pagination?.totalPages}
          onChangePage={(page) => {
            setCurrentPage(page);
            getAdminReports.execute({
              params: {
                ...currentFilters,
                limit: 10,
                page: page,
              },
            });
          }}
          currentPage={currentPage}
          className="mt-auto"
        />
      )}
    </div>
  );
}
