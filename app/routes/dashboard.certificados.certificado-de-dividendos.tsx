import { IconChevronLeft, IconDownload, IconSearch } from "@tabler/icons-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { type FieldValues, useForm } from "react-hook-form";
import {
  useCertificateDividends,
  useDownloadCertificateDividends,
  useGetSelectData,
  usePostConsultaDividendos,
} from "~/api/Consulta.api";
import type { GenericRequestObject } from "~/api/_request";
import Button from "~/UI/atoms/Button/Button";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";
import { AuthContext } from "~/contexts/ContextAuth";
import { Link, useSearchParams } from "@remix-run/react";
import { Role } from "~/types";

interface Consulta {
  empresa: string;
  data: { nrodivi: string; year: string; mneto: string }[];
}

export default function App() {
  const getSelectData = useGetSelectData() as GenericRequestObject;
  const postConsultaDiv = usePostConsultaDividendos() as GenericRequestObject;
  const { currentUser } = useContext(AuthContext);
  const {
    execute: executeDownloadCertificateDividend,
    data: dataCertificateDividendsInfo,
    loading: isLoadDownloadPDF,
  } = useCertificateDividends();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const params = useSearchParams();
  const accionista = params[0].get("accionista") ?? null;
  const apoderado = params[0].get("apoderado") ?? null;
  const accionistaFullName = params[0].get("full_name") ?? null;
  const isGetFromAgent = params[0].get("isFromGetAgent") === "true";
  const isFromThirdView = params[0].get("isFromThirdView") === "true";
  const [empresaSelection, setEmpresaSelection] = useState([]);
  const [yearDesdeSelection, setYearDesdeSelection] = useState([]);
  const [yearHastaSelection, setYearHastaSelection] = useState([]);
  const [dividendoSelection, setDividendoSelection] = useState([]);
  const [consulta, setConsulta] = useState<null | Consulta[]>(null);
  const {
    handleSubmit,
    register,
    getValues,
    formState: { errors },
    watch,
  } = useForm();

  const [prevDividend, setPrevDividend] = useState("");

  const fromDate = watch("des");

  const dividendsName = useMemo(() => {
    const dividendDic: Record<string, string> = {
      "1": "pendientes",
      "3": "pagados",
      "9": "todos",
    };

    return dividendDic[prevDividend] || "";
  }, [prevDividend]);

  const onSubmit = (data: FieldValues) => {
    const payload = {
      acc: accionista ?? currentUser?.user?.rut,
      ...data,
    };

    setPrevDividend(data.div);

    postConsultaDiv.execute({ data: payload });
    executeDownloadCertificateDividend({
      params: payload,
    });
  };

  const onClickDownload = () => {
    const dataValues = getValues();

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

    const link = document.createElement("a");
    link.href = pdfUrl as string;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);

    if ((navigator as any)?.msSaveOrOpenBlob) {
      (navigator as any).msSaveOrOpenBlob(
        new Blob([dataCertificateDividendsInfo]),
        fileName,
      );
    } else {
      link.click();
    }

    link.remove();
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    if (currentUser?.user?.rut) {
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
      setConsulta(postConsultaDiv.data);
    }
  }, [postConsultaDiv.data]);

  useEffect(() => {
    if (fromDate) {
      const desde = parseInt(fromDate);

      setYearHastaSelection(
        getSelectData.data?.sl_hasta?.filter(
          (item: { cod: string; val: string }) => parseInt(item.val) >= desde,
        ) ?? [],
      );
    }
  }, [fromDate]);

  useEffect(() => {
    if (dataCertificateDividendsInfo) {
      const url = window.URL.createObjectURL(
        new Blob([dataCertificateDividendsInfo], {
          type: "application/pdf",
        }),
      );

      setPdfUrl(url);
    }
  }, [dataCertificateDividendsInfo]);

  useEffect(() => {
    return () => {
      getSelectData.reset();
      postConsultaDiv.reset();
    };
  }, []);

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="flex items-center text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        {accionistaFullName && (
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
        Certificado de dividendos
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
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_80px_116px] gap-[32px] mt-[54px] items-end justify-start"
        onSubmit={handleSubmit(onSubmit)}
      >
        <SimpleSelect
          classes="md:col-span-full lg:col-span-3"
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
          classes="w-full lg:col-span-2"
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
          classes="w-full md:col-span-full lg:col-span-5"
          title="Dividendo"
          floatError
          options={dividendoSelection}
          hasError={errors.div}
          disabled={getSelectData?.loading}
          isLoading={getSelectData?.loading}
          {...register("div", { required: "Este campo es requerido" })}
        />

        <Button
          skeleton={getSelectData?.loading}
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

      {(isLoadDownloadPDF || postConsultaDiv.loading) && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}

      {pdfUrl &&
        !isLoadDownloadPDF &&
        postConsultaDiv.data &&
        !!consulta?.length && (
          <iframe
            src={pdfUrl}
            width="100%"
            height="350px"
            title="PDF Preview"
            className="mt-8 h-[185px] md:h-[350px] "
            style={{ border: "none" }}
          ></iframe>
        )}

      {pdfUrl &&
        !isLoadDownloadPDF &&
        postConsultaDiv.data &&
        !!consulta?.length && (
          <div className="w-full flex justify-end mt-[32px] md:mt-[16px]">
            <Button
              onClick={onClickDownload}
              rounded="xl"
              border
              classes="h-[48px] border-[#1A56DB] w-full md:max-w-[242px] "
            >
              <div className="flex gap-2 text-[#1A56DB]">
                <p className="font-bold">{"Descargar certificado"}</p>

                <IconDownload size={24} />
              </div>
            </Button>
          </div>
        )}
      {!consulta?.length && postConsultaDiv.success && (
        <InfoBox
          className="mt-8"
          title="Certificado de dividendos"
          message={`El accionista no posee dividendos ${dividendsName} en la empresa y periodo seleccionados.`}
        />
      )}
    </div>
  );
}
