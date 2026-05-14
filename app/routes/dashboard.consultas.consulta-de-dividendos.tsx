import { IconChevronLeft, IconDownload, IconSearch } from "@tabler/icons-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { type FieldValues, useForm } from "react-hook-form";
import {
  useDownloadCertificateDividends,
  useGetSelectData,
  usePostConsultaDividendos,
} from "~/api/Consulta.api";
import type { GenericRequestObject } from "~/api/_request";
import Button from "~/UI/atoms/Button/Button";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import BasicTable from "~/UI/organisms/Tables/BasicTable";
import { InfoBox, Pagination } from "~/UI/molecules";
import { AuthContext } from "~/contexts/ContextAuth";
import { Link, useSearchParams } from "@remix-run/react";
import { Role } from "~/types";

interface Consulta {
  empresa: string;
  data: { nrodivi: string; year: string; mneto: string }[];
}

interface DataTable {
  columns: { head: string; key: string; width?: string }[];
  rows: { empresa: string; nrodivi: string; year: string; mneto: string }[];
}

const tableColumns = [
  {
    head: "Empresa",
    key: "empresa",
    width: "40%",
  },
  {
    head: "Año",
    key: "year",
    width: "20%",
  },
  {
    head: "N° de dividendo",
    key: "nrodivi",
    width: "20%",
  },
  {
    head: "Monto Neto",
    key: "mneto",
    width: "20%",
  },
];

const initialPagination = {
  limit: 3,
  page: 1,
  total: 0,
};
export default function App() {
  const getSelectData = useGetSelectData() as GenericRequestObject;
  const postConsultaDiv = usePostConsultaDividendos() as GenericRequestObject;
  const { currentUser } = useContext(AuthContext);
  const {
    execute: executeDownloadCertificateDividend,
    loading: isLoadDownloadPDF,
  } = useDownloadCertificateDividends();
  const [empresaSelection, setEmpresaSelection] = useState([]);
  const [yearDesdeSelection, setYearDesdeSelection] = useState([]);
  const [yearHastaSelection, setYearHastaSelection] = useState([]);
  const [dividendoSelection, setDividendoSelection] = useState([]);
  const [consulta, setConsulta] = useState<null | Consulta[]>(null);
  const [dataTable, setDataTable] = useState<null | DataTable>(null);
  const [pagination, setPagination] = useState(initialPagination);
  const {
    handleSubmit,
    register,
    getValues,
    formState: { errors },
    watch,
  } = useForm();

  const [prevDividend, setPrevDividend] = useState("");
  const params = useSearchParams();
  const accionista = params[0].get("accionista") ?? null;
  const accionistaFullName = params[0].get("full_name") ?? null;
  const isGetFromAgent = params[0].get("isFromGetAgent") === "true";
  const apoderado = params[0].get("apoderado") ?? null;
  const isFromThirdView = params[0].get("isFromThirdView") === "true";
  const fromDate = watch("des");

  const dividendsName = useMemo(() => {
    const dividendDic: Record<string, string> = {
      "1": "pendientes",
      "3": "pagados",
      "9": "todos",
    };

    return dividendDic[prevDividend] || "";
  }, [prevDividend]);

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  const onSubmit = (data: FieldValues) => {
    setPagination(initialPagination);

    const payload = {
      acc: accionista ?? currentUser?.user?.rut,
      ...data,
    };

    setPrevDividend(data.div);

    postConsultaDiv.execute({ data: payload });
  };

  const onClickDownload = () => {
    const dataValues = getValues();

    const payload = {
      acc: accionista ?? currentUser?.user?.rut,
      ...dataValues,
    };

    const typeDiv: Record<string, string> = {
      "1": "Pendientes",
      "3": "Pagados",
    };

    const company = getSelectData?.data?.sl_empresa.find(
      (item) => item.cod === dataValues.emp,
    );

    const fileName = `Certificado de Dividendos ${
      typeDiv[dataValues.div]
    } Empresa ${company?.val} desde ${dataValues.des} hasta ${
      dataValues.has
    }.pdf`;

    executeDownloadCertificateDividend({
      params: payload,
      fileName: fileName,
    });
  };

  const onChangePagination = (page: number) => {
    setPagination({ ...pagination, page });
    setDataTable({
      columns: tableColumns,
      rows: [
        ...postConsultaDiv.data
          .slice((page - 1) * pagination.limit, page * pagination.limit)
          .reduce(
            (
              acc: {
                empresa: string;
                nrodivi: string;
                year: string;
                mneto: string;
                bgColor: string;
              }[],
              item: {
                empresa: string;
                data: {
                  nrodivi: string;
                  year: string;
                  mneto: string;
                }[];
              },
              index: number,
            ) => {
              const isSameCompanyPrev =
                acc[acc.length - 1]?.empresa === item.empresa;

              const backgroundColor = index % 2 === 0 ? "#ffff" : "#E5E7EB";

              if (!isSameCompanyPrev) {
                acc.push({
                  empresa: item.empresa,
                  nrodivi: item.data[0].nrodivi,
                  year: item.data[0].year,
                  mneto: item.data[0].mneto,
                  bgColor: backgroundColor,
                });
              }

              if (item.data.length > 1) {
                for (const data of item.data.slice(1)) {
                  acc.push({
                    empresa: " ",
                    nrodivi: data.nrodivi,
                    year: data.year,
                    mneto: data.mneto,
                    bgColor: backgroundColor,
                  });
                }
              }

              return acc;
            },
            [],
          ),
      ],
    });
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    if (accionista || currentUser?.user?.rut) {
      getSelectData.execute({
        params: { accionista: accionista ?? currentUser?.user?.rut },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, accionista]);

  useEffect(() => {
    if (getSelectData.data) {
      setEmpresaSelection(getSelectData.data?.sl_empresa);
      setYearDesdeSelection(
        getSelectData.data?.sl_desde?.length > 0
          ? getSelectData.data.sl_desde
          : [],
      );

      setDividendoSelection(getSelectData.data?.sl_dividendo);
    }
  }, [getSelectData.data]);

  useEffect(() => {
    if (postConsultaDiv.data) {
      setPagination({
        limit: initialPagination.limit,
        page: pagination.page,
        total: postConsultaDiv.data.length,
      });
      setConsulta(postConsultaDiv.data);
      setDataTable({
        columns: tableColumns,
        rows: [
          ...postConsultaDiv.data
            .slice(
              (pagination.page - 1) * pagination.limit,
              pagination.page * pagination.limit,
            )
            .reduce(
              (
                acc: {
                  empresa: string;
                  nrodivi: string;
                  year: string;
                  mneto: string;
                  bgColor: string;
                }[],
                item: {
                  empresa: string;
                  data: {
                    nrodivi: string;
                    year: string;
                    mneto: string;
                  }[];
                },
                index: number,
              ) => {
                const isSameCompanyPrev =
                  acc[acc.length - 1]?.empresa === item.empresa;

                const backgroundColor = index % 2 === 0 ? "#ffff" : "#E5E7EB";

                if (!isSameCompanyPrev) {
                  acc.push({
                    empresa: item.empresa,
                    nrodivi: item.data[0].nrodivi,
                    year: item.data[0].year,
                    mneto: item.data[0].mneto,
                    bgColor: backgroundColor,
                  });
                }

                if (item.data.length > 1) {
                  for (const data of item.data.slice(1)) {
                    acc.push({
                      empresa: " ",
                      nrodivi: data.nrodivi,
                      year: data.year,
                      mneto: data.mneto,
                      bgColor: backgroundColor,
                    });
                  }
                }

                return acc;
              },
              [],
            ),
        ],
      });
    }
  }, [postConsultaDiv.data]);

  useEffect(() => {
    if (fromDate) {
      const desde = parseInt(fromDate);

      setYearHastaSelection(
        getSelectData.data?.sl_hasta?.filter(
          (item: { cod: string; val: string }) => parseInt(item.val) >= desde,
        ) || [],
      );
    }
  }, [fromDate]);

  useEffect(() => {
    return () => {
      getSelectData.reset();
      postConsultaDiv.reset();
    };
  }, []);

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="flex items-center text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        {accionista && (
          <Link
            to={`${
              isGetFromAgent
                ? `/dashboard/admin/consultas-apoderado-${
                    isFromThirdView ? "third" : "himself"
                  }`
                : `${
                    currentUser?.user?.rol === Role.ADMINISTRADOR
                      ? "/dashboard/admin"
                      : "/dashboard"
                  }/consultas-accionistas`
            }?accionista=${accionista}&apoderado=${apoderado}${
              isFromThirdView ? `&rutSelected=${accionista}` : ""
            }`}
          >
            <div
              className="w-[24px] h-[24px] bg-[#134A80] flex items-center justify-center mr-[8px] rounded-md cursor-pointer"
              title="Volver"
            >
              <IconChevronLeft className="text-white" />
            </div>
          </Link>
        )}
        Consulta de dividendos
      </h1>

      {accionistaFullName && (
        <InfoBox
          className="mt-[28px]"
          title="Consultas accionista"
          message={
            <div>
              {"Consultando datos del accionista "}
              <b>{accionistaFullName}</b>
            </div>
          }
          type="info"
        />
      )}

      <form
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_116px] gap-[32px] mt-[54px] items-end justify-start"
        onSubmit={handleSubmit(onSubmit)}
      >
        <SimpleSelect
          classes="md:col-span-full"
          hasError={errors.emp}
          defaultValue="Seleccionar empresa"
          title="Empresa"
          floatError
          disabled={getSelectData?.loading}
          isLoading={getSelectData?.loading}
          options={empresaSelection}
          {...register("emp", { required: "Este campo es requerido" })}
        />

        <SimpleSelect
          defaultValue="Año"
          classes="w-full"
          title="Desde"
          floatError
          options={yearDesdeSelection}
          hasError={errors.des}
          disabled={getSelectData?.loading}
          isLoading={getSelectData?.loading}
          {...register("des", { required: "Este campo es requerido" })}
        />

        <SimpleSelect
          defaultValue="Año"
          classes="w-full"
          title="Hasta"
          floatError
          options={yearHastaSelection}
          hasError={errors.has}
          disabled={getSelectData?.loading}
          isLoading={getSelectData?.loading}
          {...register("has", { required: "Este campo es requerido" })}
        />

        <SimpleSelect
          defaultValue="Seleccionar tipo de dividendo"
          classes="w-full md:col-span-full lg:col-span-2"
          title="Dividendo"
          floatError
          options={dividendoSelection}
          hasError={errors.div}
          disabled={getSelectData?.loading}
          isLoading={getSelectData?.loading}
          {...register("div", { required: "Este campo es requerido" })}
        />

        <Button
          type="submit"
          rounded="xl"
          skeleton={getSelectData?.loading}
          border
          classes={`h-[52px] border-[#1A56DB] md:max-w-[116px]`}
        >
          <div className="flex gap-2 text-[#1A56DB]">
            <p className="font-bold">Buscar</p>
            <IconSearch size={24} />
          </div>
        </Button>
      </form>
      {postConsultaDiv?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      <div className="flex flex-col gap-2 mt-4">
        {consulta &&
          consulta.length > 0 &&
          dataTable &&
          !postConsultaDiv?.loading && (
            <div className="flex flex-col gap-2 mt-4">
              <BasicTable minW={"1000px"} data={dataTable} tagCol={0} />
              <div className="w-full flex justify-end mt-[52px] md:mt-[8px]">
                <Button
                  onClick={onClickDownload}
                  rounded="xl"
                  border
                  disabled={isLoadDownloadPDF}
                  classes="h-[48px] border-[#1A56DB] w-full md:max-w-[242px] "
                >
                  <div className="flex gap-2 text-[#1A56DB]">
                    <p className="font-bold">
                      {isLoadDownloadPDF
                        ? "Descargando"
                        : "Descargar certificado"}
                    </p>

                    {isLoadDownloadPDF ? (
                      <div className="loader-spinner"></div>
                    ) : (
                      <IconDownload size={24} />
                    )}
                  </div>
                </Button>
              </div>
            </div>
          )}
      </div>
      {!consulta?.length && postConsultaDiv.success && (
        <InfoBox
          className="mt-8"
          title="Consulta de dividendos"
          message={`El accionista no posee dividendos ${dividendsName} en la empresa y periodo seleccionados.`}
        />
      )}
      {!!consulta?.length && (
        <Pagination
          currentPage={pagination.page}
          pages={totalPages}
          onChangePage={onChangePagination}
        />
      )}
    </div>
  );
}
