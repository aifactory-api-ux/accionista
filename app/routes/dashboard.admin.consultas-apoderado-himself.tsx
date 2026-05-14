import { Link, useNavigate, useSearchParams } from "@remix-run/react";
import { IconChevronLeft, IconSearch } from "@tabler/icons-react";
import { type FC, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetShareholderConsultation } from "~/api/ShareholderConsultation";
import { useGetConsultaApoderado } from "~/api/Users.api";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";
import { onChangeRutFormat } from "~/utils";

type IForm = {
  rut: string;
};

type ShareholderConsultationResp = {
  have_corredor: number;
  xobservaciones: string;
  nrutac: string;
  cdigac: string;
  full_name: string;
  cestcii: string;
  ctiposoc: number;
  estado_civil: string;
  rut: string;
  comuna?: string;
  ciudad?: string;
  address?: string;
};

const QueriesOptions = [
  {
    cod: "/dashboard/consultas/cartola-de-movimientos-y-saldos",
    val: "Cartola de movimientos y saldos",
  },
  { cod: "/dashboard/consultas/consulta-de-saldos", val: "Consulta de saldos" },
  {
    cod: "/dashboard/consultas/consulta-de-dividendos",
    val: "Consulta de dividendos",
  },
  {
    cod: "/dashboard/consultas/situacion-legal-de-las-acciones",
    val: "Situación legal de las acciones",
  },
  {
    cod: "/dashboard/consultas/consulta-de-ubicacion-de-los-titulos",
    val: "Consulta de ubicación de los títulos",
  },
];

const CertificatesOptions = [
  {
    cod: "/dashboard/certificados/certificado-de-saldos",
    val: "Certificado de saldo",
  },
  {
    cod: "/dashboard/certificados/certificado-de-dividendos",
    val: "Certificado de dividendos",
  },
  {
    cod: "/dashboard/certificados/certificado-de-inversion-para-patente-municipal",
    val: "Certificado de inversión para patente municipal",
  },
  {
    cod: "/dashboard/certificados/certificado-tributario",
    val: "Certificado tributario",
  },
  {
    cod: "/dashboard/certificados/certificado-tributario-inversiones-nuevo-57-bis",
    val: "Certificado tributario inversiones nuevo 57 bis",
  },
];

const ConsultasAccionistaPage = () => {
  const params = useSearchParams();

  const accionista = params[0].get("accionista") ?? null;
  const rutApoderado = params[0].get("rutApoderado") ?? null;

  const [dataShareHolder, setDataShareHolder] =
    useState<ShareholderConsultationResp>();
  const shareholderConsultation = useGetShareholderConsultation();
  const navigate = useNavigate();
  const getConsultaApoderado = useGetConsultaApoderado();
  const [dataAgent, setDataAgent] = useState<{
    rutsAccionistas: string[];
    ctipac: string;
    rutApoderado: string;
  }>();

  const isDifferentRut =
    dataShareHolder?.rut &&
    dataAgent?.rutApoderado &&
    dataShareHolder?.rut !== dataAgent?.rutApoderado;

  const handleChangeSelect = (optionSelected: string) => {
    const rut = accionista;
    if (rut) {
      navigate(
        `${optionSelected}?accionista=${rut}&full_name=${encodeURIComponent(dataShareHolder?.full_name || "")}&isFromGetAgent=true&apoderado=${rutApoderado}`,
      );
    }
  };

  useEffect(() => {
    if (shareholderConsultation.data && !shareholderConsultation.data?.error) {
      const rut = `${shareholderConsultation.data[0]?.nrutac?.replace(
        /\./g,
        "",
      )}-${shareholderConsultation.data[0]?.cdigac}`;
      const rutApoderado = dataAgent?.rutApoderado;

      history.replaceState(
        {},
        "",
        `${location.pathname}?accionista=${rut}&apoderado=${rutApoderado}&isFromGetAgent=true`,
      );
      setDataShareHolder({
        rut,
        ...shareholderConsultation.data[0],
      });
    } else {
      setDataShareHolder(undefined);
    }
  }, [shareholderConsultation.data, rutApoderado]);

  useEffect(() => {
    if (getConsultaApoderado.data && !getConsultaApoderado.data?.error) {
      setDataAgent(getConsultaApoderado.data);
      history.replaceState(
        {},
        "",
        `${location.pathname}?accionista=${accionista}&apoderado=${accionista}&isFromGetAgent=true`,
      );
    }
  }, [getConsultaApoderado.data]);

  useEffect(() => {
    if (accionista) {
      shareholderConsultation.execute({
        params: {
          accionista: accionista,
        },
      });
    }

    getConsultaApoderado.execute({
      params: {
        rut:
          rutApoderado === "null" || !rutApoderado ? accionista : rutApoderado,
      },
    });

    return () => {
      setDataShareHolder(undefined);
      shareholderConsultation.reset();
      getConsultaApoderado.reset();
    };
  }, []);

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80] flex items-center">
        {accionista && (
          <Link to={"/dashboard/admin/consultas-apoderado"}>
            <div
              className="w-[24px] h-[24px] bg-[#134A80] flex items-center justify-center mr-[8px] rounded-md cursor-pointer"
              title="Volver"
            >
              <IconChevronLeft className="text-white" />
            </div>
          </Link>
        )}
        Consultas apoderado
      </h1>
      {shareholderConsultation.data && !shareholderConsultation.data?.error && (
        <InfoBox
          className="mt-[28px]"
          title="Consultas apoderado"
          message={
            <div>
              {"Consultando datos del accionista "}
              <b>{dataShareHolder?.full_name}</b>
            </div>
          }
          type="info"
        />
      )}
      {shareholderConsultation.data?.error && (
        <InfoBox
          className="mt-[28px]"
          title="Consultas accionista"
          message={shareholderConsultation.data?.error}
          type="error"
        />
      )}

      {shareholderConsultation.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {dataShareHolder && !shareholderConsultation.data?.error && (
        <div className="grid mt-[60px] grid-cols-1 lg:grid-cols-3 gap-y-[43px]">
          <div className="flex flex-col">
            <span className="text-sm font-medium">Nombre</span>
            <span className="text-lg text-[#9CA3AF]">
              {dataShareHolder?.full_name}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">RUT</span>
            <span className="text-lg text-[#9CA3AF]">
              {onChangeRutFormat(dataShareHolder?.rut || "", 12)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Comuna</span>
            <span className="text-lg text-[#9CA3AF]">
              {dataShareHolder?.comuna || "-"}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Ciudad</span>
            <span className="text-lg text-[#9CA3AF]">
              {dataShareHolder?.ciudad || "-"}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Domicilio</span>
            <span className="text-lg text-[#9CA3AF]">
              {dataShareHolder?.address || "-"}
            </span>
          </div>
        </div>
      )}

      {dataShareHolder && !shareholderConsultation.data?.error && (
        <>
          <div className="w-full h-[1px] border border-bor-primary my-[48px]" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-y-[43px]">
            <div className="flex flex-col">
              <span className="text-sm">Estado civil registrado</span>
              <span className="text-lg text-[#9CA3AF]">
                {dataShareHolder?.estado_civil || "-"}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm">Régimen</span>
              <span className="text-lg text-[#9CA3AF]">No aplica</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm">
                Mandatarios vigentes del accionista
              </span>
              <span className="text-lg text-[#9CA3AF]">
                {dataShareHolder?.have_corredor
                  ? "Si tiene mandatarios vigentes"
                  : "No tiene mandatarios vigentes"}
              </span>
            </div>
          </div>
        </>
      )}

      {dataShareHolder &&
        !shareholderConsultation.data?.error &&
        !isDifferentRut && (
          <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80] mt-[32px]">
            Datos y documentos del accionista
          </h1>
        )}
      {dataShareHolder &&
        !shareholderConsultation.data?.error &&
        !isDifferentRut && (
          <div className="mt-[24px] grid grid-cols-1   md:grid-cols-2 gap-[16px]">
            <SimpleSelect
              onChange={(e) => handleChangeSelect(e.target.value)}
              defaultValue="Seleccione su tipo de consulta"
              options={QueriesOptions}
              title="Consulta"
            />
            <SimpleSelect
              onChange={(e) => handleChangeSelect(e.target.value)}
              defaultValue="Seleccione su tipo de certificado"
              options={CertificatesOptions}
              title="Certificados"
            />
          </div>
        )}
    </div>
  );
};

export default ConsultasAccionistaPage;
