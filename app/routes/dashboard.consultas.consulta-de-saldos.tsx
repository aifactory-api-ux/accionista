import { IconChevronLeft, IconDownload } from "@tabler/icons-react";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import Button from "~/UI/atoms/Button/Button";
import BasicTable from "~/UI/organisms/Tables/BasicTable";

import { FieldValues, useForm } from "react-hook-form";
import { AuthContext } from "~/contexts/ContextAuth";
import { useContext, useEffect, useMemo, useState } from "react";
import { InfoBox, Pagination } from "~/UI/molecules";
import {
  useGetConsultationBalance,
  useGetSLConsultationBalance,
  usePostConsultationBalance,
} from "~/api/ConsultationBalance";
import { Link, useSearchParams } from "@remix-run/react";
import { Role } from "~/types";

export default function App() {
  const SLConsulationBalance = useGetSLConsultationBalance();
  const PostConsulationBalance = usePostConsultationBalance();
  const { data, execute, loading } = useGetConsultationBalance();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const params = useSearchParams();
  const accionista = params[0].get("accionista") ?? null;
  const accionistaFullName = params[0].get("full_name") ?? null;
  const isGetFromAgent = params[0].get("isFromGetAgent") === "true";
  const apoderado = params[0].get("apoderado") ?? null;
  const isFromThirdView = params[0].get("isFromThirdView") === "true";

  const onClickDownload = () => {
    const link = document.createElement("a");
    link.href = pdfUrl as string;
    const fileName = `Certificado de saldo.pdf`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);

    // Para dispositivos móviles y navegadores que no soportan createObjectURL
    if ((navigator as any)?.msSaveOrOpenBlob) {
      (navigator as any).msSaveOrOpenBlob(new Blob([data]), fileName);
    } else {
      link.click();
    }

    link.remove();
  };

  const {
    handleSubmit,
    register,
    formState: { errors },
    watch,
  } = useForm();
  const emp = watch("emp");
  const { currentUser } = useContext(AuthContext);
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
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
  });

  const onSubmit = (data: FieldValues) => {
    const payload = {
      acc: accionista ?? currentUser?.user?.rut_accionista,
      ...data,
    };
  };

  const handlePagination = (page: number) => {
    setPagination((prev) => ({
      ...prev,
      page,
    }));
    setDataTable((prev) => ({
      ...prev,
      rows: PostConsulationBalance.data?.slice((page - 1) * 10, page * 10),
    }));
  };

  useEffect(() => {
    if (currentUser?.user?.rut || accionista) {
      SLConsulationBalance.execute({
        params: {
          accionista: accionista ?? currentUser?.user?.rut,
        },
      });
    }
  }, [accionista, currentUser?.user?.rut]);

  useEffect(() => {
    if (emp) {
      execute({
        params: {
          rutAccionista: accionista ?? currentUser.user.rut,
          emp: emp,
        },
        onSuccess: (res) => {
          const isBlobJson = (res.data as Blob).type === "application/json";

          if (isBlobJson) {
            setPdfUrl(null);
            return;
          }
          const url = window.URL.createObjectURL(
            new Blob([res.data], {
              type: "application/pdf",
            }),
          );

          setPdfUrl(url);
        },
      });
    }
  }, [accionista, emp]);

  useEffect(() => {
    emp &&
      PostConsulationBalance.execute({
        data: {
          rut: accionista ?? currentUser?.user?.rut,
          emp: emp,
        },
        onSuccess: (res) => {
          const dataTable = {
            columns: [
              {
                head: "Empresa",
                key: "empresa",
                width: "25%",
              },
              {
                head: "Registradas en la compañía",
                key: "regComp",
                width: "25%",
              },
              {
                head: "Registradas en D.C.V. *",
                key: "regDcv",
                width: "25%",
              },
              {
                head: "Cantidad de acciones",
                key: "canAcc",
                width: "25%",
              },
            ],
            rows: [
              ...(res.data?.data
                ?.slice((pagination.page - 1) * 10, pagination.page * 10)
                .map((item) => ({
                  ...item,
                })) ?? []),
            ],
          };
          setDataTable(dataTable);
        },
      });
  }, [accionista, emp]);

  useEffect(() => {
    return () => {
      SLConsulationBalance.reset();
      PostConsulationBalance.reset();
    };
  }, []);

  const companiesSelectOptions = useMemo(() => {
    const data = SLConsulationBalance?.data ?? [];
    if (data.length === 0) return [];

    return [
      {
        cod: "todas",
        val: "Todas",
      },
      ...data
        .sort((a: any, b: any) => a.val.localeCompare(b.val))
        .filter((item: any) => item.cod !== "todas" && item.val !== "Todas"),
    ];
  }, [SLConsulationBalance?.data]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="flex items-center px-[20px] md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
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
        Consulta de saldos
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
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1  gap-[24px] mt-[32px] items-end"
      >
        <SimpleSelect
          classes="w-full"
          title="Empresa"
          defaultValue="Seleccionar empresa"
          options={companiesSelectOptions}
          disabled={SLConsulationBalance?.loading}
          isLoading={SLConsulationBalance?.loading}
          hasError={errors.emp}
          floatError
          {...register("emp", { required: "Este campo es requerido" })}
        />
      </form>

      {PostConsulationBalance.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}

      {!!dataTable?.rows?.length && !PostConsulationBalance.loading && (
        <div className="mt-[32px] w-full">
          <BasicTable minW={"1000px"} data={dataTable} tagCol={0} />
          <p className="text-sm text-[#1f2a37] mt-1">
            *Depósito Central de Valores
          </p>
        </div>
      )}

      {!!dataTable?.rows?.length && !PostConsulationBalance.loading && (
        <div className="w-full flex justify-end mt-[32px] md:mt-[16px]">
          <Button
            rounded="xl"
            border
            classes="h-[48px] border-[#1A56DB] w-full md:max-w-[242px] "
            onClick={onClickDownload}
            isLoading={loading}
          >
            <div className="flex gap-2 text-[#1A56DB]">
              <p className="font-bold">{"Descargar certificado"}</p>

              <IconDownload size={24} />
            </div>
          </Button>
        </div>
      )}

      {!!dataTable?.rows?.length && !PostConsulationBalance.loading && (
        <Pagination
          currentPage={pagination.page}
          pages={Math.ceil(PostConsulationBalance.data?.length / 10) || 1}
          onChangePage={handlePagination}
          className="mt-8"
        />
      )}
    </div>
  );
}
