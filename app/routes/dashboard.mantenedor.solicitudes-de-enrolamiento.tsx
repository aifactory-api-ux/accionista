import { useLocation, useNavigate } from "@remix-run/react";
import {
  IconCircleCheckFilled,
  IconCircleXFilled,
  IconEye,
  IconFileExport,
  IconSearch,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import saveAs from "file-saver";
import * as XLSX from "xlsx";
import {
  useGetAllUserEnlistments,
  useGetSLUserEnlistments,
  useGetUserEnlistments,
} from "~/api/Enlistment.api";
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
    val: "Pendiente",
    cod: "pending",
    color: "#FDF6B2",
    textColor: "#723B13",
  },
  {
    val: "En Revision",
    cod: "reviewing",
    color: "#ffaa3b",
  },
  {
    val: "Token expirado",
    cod: "expired",
    color: "#FFC23B",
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
  {
    val: "Rechazado",
    cod: "rejected",
    color: "#E35169",
    textColor: "#FFFFFF",
  },
  {
    val: "Finalizado",
    cod: "finished",
    color: "#6644FF",
    textColor: "#FFFFFF",
  },
  {
    val: "Finalizado",
    cod: "finish",
    color: "#6644FF",
    textColor: "#FFFFFF",
  },
];

const Tabs = ({
  onChangeTab,
  currentTab: currentTabProp = "accionista",
}: {
  onChangeTab?: (tab: string) => void;
  currentTab?: string;
}) => {
  const [currentTab, setCurrentTab] = useState(currentTabProp);

  useEffect(() => {
    setCurrentTab(currentTabProp);
  }, [currentTabProp]);

  const isActiveClass = "border-b-2 border-b-[#134A80] text-[#134A80]";
  const isInactiveClass = "border-b-2 border-b-[#868789] text-[#868789]";

  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={() => {
          setCurrentTab("accionista");
          onChangeTab?.("accionista");
        }}
        className={`cursor-pointer p-4 min-w-[200px] ${
          currentTab === "accionista" ? isActiveClass : isInactiveClass
        } `}
      >
        Accionista
      </button>
      <button
        type="button"
        onClick={() => {
          setCurrentTab("corredor");
          onChangeTab?.("corredor");
        }}
        className={`cursor-pointer py-4 min-w-[200px] text-center ${
          currentTab === "corredor" ? isActiveClass : isInactiveClass
        }`}
      >
        Apoderado
      </button>
    </div>
  );
};

export default function App() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    defaultValues: {
      status: "all",
      des: "",
      has: "",
    },
  });

  const hasDate = watch("has");
  const fromDate = watch("des");
  const status = watch("status");

  const [currentPayload, setCurrentPayload] = useState<{
    status?: string;
    type: string;
    des?: string;
    has?: string;
  }>();
  const getUserEnlistments = useGetUserEnlistments();
  const getAllUserEnlistments = useGetAllUserEnlistments();
  const getSLUserEnlistments = useGetSLUserEnlistments();
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
  });
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const initialStatus = params.get("status") || "all";
  const initialType = params.get("type") || "accionista";
  const initialDes = params.get("des") || "";
  const initialHas = params.get("has") || "";
  const initialPage = Number(params.get("page")) || 1;
  const initialTotalPages = Number(params.get("totalPages")) || 1;
  const initialPayload = {
    status: initialStatus,
    type: initialType,
  };


  const renderInformeTocCell = (row: any) => (
    <div className="flex justify-center">
      {row.informe_sovos ? (
        <IconCircleCheckFilled className="text-[#2ECDA7]" size={24} />
      ) : (
        <IconCircleXFilled className="text-[#E02424]" size={24} />
      )}
    </div>
  );

  const renderValidacionIdentidadCell = (row: any) => (
    <div className="flex justify-center font-semibold">
      {row.skip_sovos ? "NO" : "SI"}
    </div>
  );

  const columnAccionista = [
    {
      head: "RUT accionista",
      key: "rut",
      width: "12.5%",
    },
    {
      head: "Nombre",
      key: "name",
      width: "12.5%",
    },
    {
      head: "Fecha de solicitud de enrolamiento",
      key: "date_created",
      width: "12.5%",
    },
    {
      head: "Tipo de usuario",
      key: "tipoUsuario",
      width: "12.5%",
    },
    {
      head: "Estado de solicitud",
      key: "status",
      width: "12.5%",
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
      head: "Validación Identidad",
      key: "skip_sovos",
      width: "12.5%",
      render: renderValidacionIdentidadCell,
    },
    {
      head: "Informe TOC",
      key: "informe_sovos",
      width: "12.5%",
      render: renderInformeTocCell,
    },
    {
      head: "Opciones",
      key: "",
      width: "12.5%",
      render: (row: any) => {
        return (
          <div className="flex">
            <IconEye
              onClick={() =>
                navigate(
                  `/dashboard/mantenedor/vizualizando-solicitud-de-enrolamiento?rut=${
                    row.rut
                  }${row?.rut2 ? `&rut2=${row.rut2}` : ""}&type=${
                    row.type
                  }&id=${row.id}`,
                )
              }
              size={24}
              className="text-[#134A80] cursor-pointer"
            />
          </div>
        );
      },
    },
  ];

  const columnApoderado = [
    {
      head: "RUT accionista",
      key: "rut2",
      width: "11.11%",
    },
    {
      head: "Nombre accionista",
      key: "name",
      width: "11.11%",
    },
    {
      head: "RUT apoderado",
      key: "rut",
      width: "11.11%",
    },
    {
      head: "Nombre apoderado",
      key: "nombre_apoderado",
      width: "11.11%",
    },
    {
      head: "Fecha de solicitud de enrolamiento",
      key: "date_created",
      width: "11.11%",
    },
    {
      head: "Estado de solicitud",
      key: "status",
      width: "11.11%",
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
      head: "Validación Identidad",
      key: "skip_sovos",
      width: "11.11%",
      render: renderValidacionIdentidadCell,
    },
    {
      head: "Informe TOC",
      key: "informe_sovos",
      width: "11.11%",
      render: renderInformeTocCell,
    },
    {
      head: "Opciones",
      key: "",
      width: "11.12%",
      render: (row: any) => {
        return (
          <div className="flex">
            <IconEye
              onClick={() =>
                navigate(
                  `/dashboard/mantenedor/vizualizando-solicitud-de-enrolamiento?rut=${
                    row.rut
                  }${row?.rut2 ? `&rut2=${row.rut2}` : ""}&type=${
                    row.type
                  }&id=${row.id}`,
                )
              }
              size={24}
              className="text-[#134A80] cursor-pointer"
            />
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    if (params.get("status")) {
      setCurrentPayload(initialPayload);
      setPagination({
        page: initialPage,
        totalPages: initialTotalPages,
      });

      getSLUserEnlistments.execute({
        onSuccess: () => {
          reset({
            status: initialPayload.status,
            type: initialPayload.type,
            des: initialDes,
            has: initialHas,
          });
          getUserEnlistments.execute({
            params: {
              page: initialPage,
              limit: 20,
              type: initialType,
              status:
                initialPayload.status === "all" ? "" : initialPayload.status,
              des: initialDes,
              has: initialHas,
              sort: "-id",
            },
            onSuccess: ({ data }) => {
              setDataTable((prev) => ({
                ...prev,
                rows: data.data?.map((item: any) => parseRequestData(item)),
              }));
              setPagination({
                page: data?.pagination?.currentPage ?? 1,
                totalPages: data?.pagination?.totalPages ?? 1,
              });
            },
            onError: (error) => {
              setDataTable((prev) => ({
                ...prev,
                rows: [],
              }));
            },
          });
        },
      });
    }
  }, []);

  useEffect(() => {
    setCurrentPayload(initialPayload);
    setPagination({
      page: initialPage,
      totalPages: initialTotalPages,
    });

    getSLUserEnlistments.execute({
      onSuccess: () => {
        reset({
          status: initialPayload.status,
          type: initialPayload.type,
          des: initialDes,
          has: initialHas,
        });
        getUserEnlistments.execute({
          params: {
            page: initialPage,
            limit: 20,
            type: initialType,
            status:
              initialPayload.status === "all" ? "" : initialPayload.status,
            des: initialDes,
            has: initialHas,
            sort: "-id",
          },
          onSuccess: ({ data }) => {
            setDataTable((prev) => ({
              ...prev,
              rows: data.data?.map((item: any) => parseRequestData(item)),
            }));
            setPagination({
              page: data?.pagination?.currentPage ?? 1,
              totalPages: data?.pagination?.totalPages ?? 1,
            });
          },
          onError: (error) => {
            setDataTable((prev) => ({
              ...prev,
              rows: [],
            }));
          },
        });
      },
    });
  }, []);

  const setCurrentPayloadInUrl = (payload: {
    status?: string;
    type: string;
    des?: string;
    has?: string;
    totalPages?: number;
    page?: number;
  }) => {
    const params = new URLSearchParams();
    if (payload.status) params.set("status", payload.status);
    if (payload.type) params.set("type", payload.type);
    if (payload.des) params.set("des", payload.des);
    if (payload.has) params.set("has", payload.has);
    if (payload.page) params.set("page", payload.page.toString());
    if (payload.totalPages)
      params.set("totalPages", payload.totalPages.toString());
    navigate(`/dashboard/mantenedor/solicitudes-de-enrolamiento?${params}`);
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

  const parseRequestData = (data: any) => {
    return {
      rut: onChangeRutFormat(data.rut, 12),
      rut2: onChangeRutFormat(data.rut2, 12),
      type: data.type,
      name: data.data?.nombre_accionista,
      nombre_apoderado: data.data?.nombre_corredor,
      date_created: dayjs.utc(data.date_created).format("DD/MM/YYYY"),
      tipoUsuario: data.data?.tipo_accionista,
      status: data.status,
      id: data.id,
      informe_sovos: Boolean(data.informe_sovos),
      skip_sovos: Boolean(data.skip_sovos),
    };
  };

  const onSubmit = (data: any) => {
    setCurrentPayload({
      status: data.status ?? undefined,
      type: currentPayload?.type ?? "accionista",
      des: data.des ? dayjs(data.des).startOf("day").toISOString() : undefined,
      has: data.has ? dayjs(data.has).endOf("day").toISOString() : undefined,
    });
    setCurrentPayloadInUrl({
      status: data.status,
      type: currentPayload?.type ?? "accionista",
      des: data.des ? dayjs(data.des).startOf("day").toISOString() : "",
      has: data.has ? dayjs(data.has).endOf("day").toISOString() : "",
      page: pagination.page,
      totalPages: pagination.totalPages,
    });
    getUserEnlistments.execute({
      params: {
        page: 1,
        limit: 20,
        type: currentPayload?.type ?? "accionista",
        status: data.status === "all" ? "" : data.status ?? undefined,
        sort: "-id",
        des: data.des
          ? dayjs
              .utc(dayjs(data.des).format("YYYY-MM-DD"))
              .startOf("day")
              .toISOString()
          : undefined,
        has: data.has
          ? dayjs
              .utc(dayjs(data.has).format("YYYY-MM-DD"))
              .endOf("day")
              .toISOString()
          : undefined,
      },
      onSuccess: ({ data }) => {
        setDataTable((prev) => ({
          ...prev,
          rows: data.data?.map((item: any) => parseRequestData(item)),
        }));
        setPagination({
          page: data?.pagination?.currentPage ?? 1,
          totalPages: data?.pagination.totalPages ?? 1,
        });
      },
      onError: (error) => {
        setDataTable((prev) => ({
          ...prev,
          rows: [],
        }));
      },
    });
  };

  useEffect(() => {
    const dataTable = {
      columns:
        currentPayload?.type === "accionista"
          ? columnAccionista
          : columnApoderado,
      rows: [],
    };
    setDataTable(dataTable);
  }, [currentPayload?.type]);

  useEffect(() => {
    getSLUserEnlistments.execute({});
  }, []);

  const handlePagination = (page: number) => {
    setPagination((prev) => ({
      ...prev,
      page,
    }));
    setCurrentPayload({
      status: currentPayload?.status ?? undefined,
      type: currentPayload?.type ?? "accionista",
    });

    getUserEnlistments.execute({
      params: {
        page: page,
        limit: 20,
        type: currentPayload?.type,
        status:
          currentPayload?.status === "all"
            ? ""
            : currentPayload?.status ?? undefined,
        sort: "-id",
        des: fromDate
          ? dayjs
              .utc(dayjs(fromDate).format("YYYY-MM-DD"))
              .startOf("day")
              .toISOString()
          : undefined,
        has: hasDate
          ? dayjs
              .utc(dayjs(hasDate).format("YYYY-MM-DD"))
              .endOf("day")
              .toISOString()
          : undefined,
      },
      onSuccess: ({ data }) => {
        setDataTable((prev) => ({
          ...prev,
          rows: data.data?.map((item: any) => parseRequestData(item)),
        }));
      },
      onError: (error) => {
        setDataTable((prev) => ({
          ...prev,
          rows: [],
        }));
      },
    });
  };

  const exportToExcel = () => {
    getAllUserEnlistments.execute({
      params: {
        page: 1,
        limit: 1000,
        type: currentPayload?.type ?? "accionista",
        status:
          currentPayload?.status === "all"
            ? ""
            : currentPayload?.status ?? undefined,
        sort: "-id",
        des: fromDate
          ? dayjs
              .utc(dayjs(fromDate).format("YYYY-MM-DD"))
              .startOf("day")
              .toISOString()
          : undefined,
        has: hasDate
          ? dayjs
              .utc(dayjs(hasDate).format("YYYY-MM-DD"))
              .endOf("day")
              .toISOString()
          : undefined,
      },
    });
  };

  useEffect(() => {
    return () => {
      getAllUserEnlistments.reset();
    };
  }, []);

  useEffect(() => {
    if (getAllUserEnlistments.data && !getAllUserEnlistments.loading) {
      const isApoderado = currentPayload?.type === "corredor";
      const rows = (getAllUserEnlistments.data?.data ?? []).map((item: any) => {
        const status = statusOptions.find((s) => s.cod === item.status)?.val;
        const dateCreated = dayjs.utc(item.date_created).format("DD/MM/YYYY");
        const informeToc = item.informe_sovos ? "Sí" : "No";
        const validacionIdentidad = item.skip_sovos ? "NO" : "SI";
        if (isApoderado) {
          return {
            "RUT accionista": onChangeRutFormat(item.rut2, 12),
            "Nombre accionista": item.data?.nombre_accionista ?? "",
            "RUT apoderado": onChangeRutFormat(item.rut, 12),
            "Nombre apoderado": item.data?.nombre_corredor ?? "",
            "Fecha de solicitud de enrolamiento": dateCreated,
            "Estado de solicitud": status ?? "",
            "Validación Identidad": validacionIdentidad,
            "Informe TOC": informeToc,
          };
        }
        return {
          "RUT accionista": onChangeRutFormat(item.rut, 12),
          Nombre: item.data?.nombre_accionista ?? "",
          "Fecha de solicitud de enrolamiento": dateCreated,
          "Tipo de usuario": item.data?.tipo_accionista ?? "",
          "Estado de solicitud": status ?? "",
          "Validación Identidad": validacionIdentidad,
          "Informe TOC": informeToc,
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(rows);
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
        `Solicitud enrolamiento - ${
          isApoderado ? "Apoderado" : "Accionista"
        }.xlsx`,
      );
      getAllUserEnlistments.reset();
    }
  }, [getAllUserEnlistments.data, getAllUserEnlistments.loading]);

  const handleChangeTab = (tab: string) => {
    setCurrentPayload({
      status: currentPayload?.status ?? undefined,
      type: tab,
    });
    setCurrentPayloadInUrl({
      type: tab,
      status:
        currentPayload?.status === ""
          ? "all"
          : currentPayload?.status ?? undefined,
      des: fromDate ? dayjs(fromDate).startOf("day").toISOString() : "",
      has: hasDate ? dayjs(hasDate).endOf("day").toISOString() : "",
      page: 1,
      totalPages: 1,
    });
    getUserEnlistments.execute({
      params: {
        page: 1,
        limit: 20,
        type: tab,
        status:
          currentPayload?.status === "all"
            ? ""
            : currentPayload?.status ?? undefined,
        des: fromDate
          ? dayjs
              .utc(dayjs(fromDate).format("YYYY-MM-DD"))
              .startOf("day")
              .toISOString()
          : "",
        has: hasDate
          ? dayjs
              .utc(dayjs(hasDate).format("YYYY-MM-DD"))
              .endOf("day")
              .toISOString()
          : "",
        sort: "-id",
      },
      onSuccess: ({ data }) => {
        setDataTable((prev) => ({
          ...prev,
          rows: data.data?.map((item: any) => parseRequestData(item)),
        }));
        setPagination({
          page: data?.pagination?.currentPage ?? 1,
          totalPages: data?.pagination?.totalPages ?? 1,
        });
      },
      onError: (error) => {
        setDataTable((prev) => ({
          ...prev,
          rows: [],
        }));
      },
    });
  };

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="px-[20px] md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Solicitud enrolamiento
      </h1>
      <form
        className="grid grid-cols-1  lg:grid-cols-[3fr_1fr_1fr_116px] gap-[32px] mt-[54px] items-end justify-start"
        onSubmit={handleSubmit(onSubmit)}
      >
        <SimpleSelect
          options={
            getSLUserEnlistments.data?.status?.map((item) => ({
              cod: item.value === "" ? "all" : item.value,
              val: item.label,
            })) ?? []
          }
          classes="w-full"
          hasError={errors.status}
          defaultValue={
            status === "all" ? "Todos los estados" : "Seleccionar estado"
          }
          value={status}
          title="Estado de solicitud"
          floatError
          {...register("status")}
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
              setValue("has", "");
            }
          }}
          {...register("des", {
            required: "Este campo es requerido",
          })}
        />

        <SimpleDatePicker
          defaultValue="dd/mm/aaaa"
          classes="w-full"
          title="Hasta"
          floatError
          value={hasDate}
          onSelect={(date) => setValue("has", date)}
          minDate={fromDate ? dayjs(fromDate).toDate() : undefined}
          hasError={errors.has}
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
      {getUserEnlistments.isConsulted && (
        <div className="grid grid-cols-3 items-center mt-8">
          <div className="justify-self-start">
               <Button
                onClick={exportToExcel}
                isLoading={getAllUserEnlistments.loading}
                rounded="xl"
                border
                classes="h-[48px] border-[#1A56DB] md:max-w-[242px] cursor-pointer"
              >
                <div className="flex gap-2 text-[#1A56DB]">
                  <p className="font-bold">Exportar Excel</p>
                  <IconFileExport size={24} />
                </div>
              </Button>
          </div>
          <Tabs
            currentTab={currentPayload?.type}
            onChangeTab={handleChangeTab}
          />
          <div />
        </div>
      )}
      {getUserEnlistments?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {getUserEnlistments.isConsulted &&
        (getUserEnlistments.error ||
          getUserEnlistments.data?.data?.length === 0) && (
          <InfoBox
            title="Solicitud enrolamiento"
            type="error"
            message="No se encontraron resultados"
            className="mt-4"
          />
        )}

      {!getUserEnlistments.error &&
        getUserEnlistments.success &&
        getUserEnlistments.isConsulted &&
        getUserEnlistments.data?.data?.length > 0 && (
          <>
            <BasicTable classes="mt-8" minW={"1000px"} data={dataTable} />
            <Pagination
              currentPage={pagination.page}
              pages={Math.ceil(pagination.totalPages)}
              onChangePage={handlePagination}
              className="mt-8"
            />
          </>
        )}
    </div>
  );
}
