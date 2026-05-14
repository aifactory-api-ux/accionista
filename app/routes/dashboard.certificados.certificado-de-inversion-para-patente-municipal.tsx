import { Link, useSearchParams } from "@remix-run/react";
import { IconChevronLeft, IconDownload, IconSearch } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useContext, useEffect, useMemo, useState } from "react";
import { type FieldValues, useForm } from "react-hook-form";
import {
  useGetInvestmentCertificatePatent,
  useGetInvestmentCertificatePatentInfo,
  useGetSLInvestmentCertificatePatent,
} from "~/api/InvestmentCertificatePantent.api";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import Button from "~/UI/atoms/Button/Button";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";

type SLInvestmentCertificatePatent = {
  cod: number;
  val: string;
  serie?: string;
  years: {
    año: number;
  }[];
};

const ModalAlert = ({
  isOpen,
  onClose,
  controlEmisionDate,
  onOk,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOk: () => void;
  controlEmisionDate: string;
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
        <div>
          <p className="text-base text-t-secondary text-center mt-[8px]">
            Aún no se encuentra disponible certificado Inversión para Patente
            Municipal para el año y empresa seleccionado
          </p>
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
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isOpenModalAlert, setIsOpenModalAlert] = useState(false);
  const {
    data: dataSLInvestmentCertificatePatent,
    execute: getSLInvestmentCertificatePatent,
    loading: isLoadSLInvestmentCertificatePatent,
    reset: resetSLInvestmentCertificatePatent,
  } = useGetSLInvestmentCertificatePatent();

  const {
    data: dataInvestmentCertificatePatent,
    execute: getInvestmentCertificatePatent,
    loading: isLoadInvestmentCertificatePatent,
    reset: resetInvestmentCertificatePatent,
  } = useGetInvestmentCertificatePatent();

  const {
    data: dataInvestmentCertificatePatentInfo,
    execute: getInvestmentCertificatePatentInfo,
    loading: isLoadInvestmentCertificatePatentInfo,
    success: isSuccessInvestmentCertificatePatentInfo,
    reset: resetInvestmentCertificatePatentInfo,
  } = useGetInvestmentCertificatePatentInfo();

  const { currentUser } = useContext(AuthContext);
  const params = useSearchParams();
  const accionista = params[0].get("accionista") ?? null;
  const accionistaFullName = params[0].get("full_name") ?? null;
  const isGetFromAgent = params[0].get("isFromGetAgent") === "true";
  const apoderado = params[0].get("apoderado") ?? null;
  const isFromThirdView = params[0].get("isFromThirdView") === "true";
  const { handleSubmit, register, watch, formState, getValues, setValue } =
    useForm();
  const empValue = watch("emp");
  const empSerie = watch("serie");

  const companiesSelectOptions = useMemo(() => {
    return [
      ...(dataSLInvestmentCertificatePatent ?? [])
        .sort((a: any, b: any) => a.val.localeCompare(b.val))
        .map((item: any) => ({
          cod: item.cod,
          val: `${item.val} ${item.serie ? `- Serie ${item.serie}` : ""}`,
          serie: item.serie,
        })),
    ];
  }, [dataSLInvestmentCertificatePatent]);

  const companySelected = useMemo(
    () =>
      dataSLInvestmentCertificatePatent?.find(
        (comp: any) => String(comp.cod) === String(empValue),
      ),
    [empValue, dataSLInvestmentCertificatePatent],
  );

  const onSubmit = (data: FieldValues) => {
    const controlEmisionList = companySelected.controlEmision;

    const generateCertificate = () => {
      getInvestmentCertificatePatentInfo({
        data: {
          rut: accionista ?? currentUser?.user?.rut,
          emp: data.emp,
          year: data.year,
          type: accionista ? "accionista" : "corredor",
          serie: data.serie,
        },
      });
    };

    if (!controlEmisionList || controlEmisionList.length === 0) {
      generateCertificate();
      return;
    }

    const controlEmisionForYear = controlEmisionList.find(
      (item: { fecha_cert_inv: string | null; year: string }) =>
        String(item.year) === String(data.year),
    );

    if (!controlEmisionForYear?.fecha_cert_inv) {
      generateCertificate();
      return;
    }

    const fechaCertInv = controlEmisionForYear.fecha_cert_inv;

    if (!fechaCertInv) {
      setIsOpenModalAlert(true);
      return;
    }

    const now = dayjs();
    const controlEmisionDate = dayjs(fechaCertInv);
    if (now.isBefore(controlEmisionDate)) {
      setIsOpenModalAlert(true);
      return;
    }

    generateCertificate();
  };

  const onClickDownload = () => {
    const link = document.createElement("a");
    link.href = pdfUrl as string;
    const fileName = `certificado-de-inversion-para-patente-municipal.pdf`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);

    if ((navigator as any)?.msSaveOrOpenBlob) {
      (navigator as any).msSaveOrOpenBlob(
        new Blob([dataInvestmentCertificatePatent]),
        fileName,
      );
    } else {
      link.click();
    }

    link.remove();
  };

  const currentEmpYears = useMemo(() => {
    return (
      dataSLInvestmentCertificatePatent?.find(
        (item: SLInvestmentCertificatePatent) =>
          item.serie
            ? item.cod === Number(empValue) && item.serie === empSerie
            : item.cod === Number(empValue),
      )?.years as SLInvestmentCertificatePatent["years"]
    )?.sort((a, b) => b.año - a.año);
  }, [dataSLInvestmentCertificatePatent, empValue, empSerie]);

  const isEmptyCertificate = useMemo(() => {
    return (
      dataInvestmentCertificatePatentInfo?.monto_invertido === "0" &&
      dataInvestmentCertificatePatentInfo?.valor_libro === "0" &&
      dataInvestmentCertificatePatentInfo?.numero_acciones === "0" &&
      dataInvestmentCertificatePatentInfo?.porcentaje_participacion ===
        "0,000" &&
      dataInvestmentCertificatePatentInfo?.saldo_dcv === 0
    );
  }, [dataInvestmentCertificatePatentInfo]);

  useEffect(() => {
    (currentUser?.user?.rut || accionista) &&
      getSLInvestmentCertificatePatent({
        params: {
          accionista: accionista ?? currentUser?.user?.rut,
        },
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, accionista]);

  useEffect(() => {
    if (dataInvestmentCertificatePatent) {
      const url = window.URL.createObjectURL(
        new Blob([dataInvestmentCertificatePatent], {
          type: "application/pdf",
        }),
      );

      setPdfUrl(url);
    }
  }, [dataInvestmentCertificatePatent]);

  useEffect(() => {
    if (dataInvestmentCertificatePatentInfo && !isEmptyCertificate) {
      const values = getValues();
      const isAccionista = currentUser.user.rol === Role.ACCIONISTA;
      getInvestmentCertificatePatent({
        params: {
          rutAccionista: accionista ?? currentUser?.user?.rut,
          emp: values.emp,
          year: values.year,
          type: accionista || isAccionista ? "accionista" : "corredor",
          serie: values.serie,
        },
      });
    }
  }, [dataInvestmentCertificatePatentInfo, isEmptyCertificate]);

  useEffect(() => {
    return () => {
      resetSLInvestmentCertificatePatent();
      resetInvestmentCertificatePatent();
      resetInvestmentCertificatePatentInfo();
    };
  }, []);

  return (
    <div className="pt-[54px] pl-[20px] pr-[20px] flex flex-col xl:pt-[62px] xl:pl-[66px] xl:pr-[49px]">
      <h1 className="flex items-center text-[24px] font-bold text-[#134A80] text-center  xl:text-start  xl:text-[36px] xl:leading-[54px]">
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
        Certificado de inversión para patente municipal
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
        className="flex flex-col gap-4 mt-[28px]"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex items-end gap-[32px] flex-col  xl:flex-row xl:gap-[22px] ">
          <SimpleSelect
            classes="w-[100%] xl:w-[70%]"
            title="Empresa"
            options={companiesSelectOptions ?? []}
            defaultValue="Seleccionar empresa"
            hasError={formState.errors.emp}
            onSelect={(option, objOption: any) => {
              setValue("serie", objOption?.serie);
            }}
            floatError
            isLoading={isLoadSLInvestmentCertificatePatent}
            {...register("emp", {
              required: "Este campo es requerido",
            })}
          />
          <SimpleSelect
            classes="w-[100%] xl:w-[30%]"
            title="Año"
            disabled={!currentEmpYears}
            hasError={formState.errors.year}
            floatError
            isLoading={isLoadSLInvestmentCertificatePatent}
            options={
              currentEmpYears?.map((item) => ({
                cod: String(item),
                val: String(item),
              })) ?? []
            }
            defaultValue="Seleccionar año"
            {...register("year", {
              required: "Este campo es requerido",
            })}
          />
          <Button
            type="submit"
            rounded="xl"
            border
            skeleton={isLoadSLInvestmentCertificatePatent}
            classes="h-[52px] border-[#1A56DB] w-full xl:w-[116px] cursor-pointer"
          >
            <div className="flex gap-2 text-[#1A56DB]">
              <p className="font-bold">Buscar</p>
              <IconSearch size={24} />
            </div>
          </Button>
        </div>
      </form>

      {(isLoadInvestmentCertificatePatentInfo ||
        isLoadInvestmentCertificatePatent) && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}

      {isEmptyCertificate &&
        isSuccessInvestmentCertificatePatentInfo &&
        !isLoadInvestmentCertificatePatentInfo && (
          <InfoBox
            className="mt-8"
            title="Certificado de inversión para patente municipal"
            message={`El accionista no posee certificado de inversión para patente municipal en la empresa y periodo seleccionados.`}
          />
        )}

      {pdfUrl &&
        !isEmptyCertificate &&
        !isLoadInvestmentCertificatePatent &&
        !isLoadInvestmentCertificatePatentInfo && (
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
        !isEmptyCertificate &&
        !isLoadInvestmentCertificatePatent &&
        !isLoadInvestmentCertificatePatentInfo && (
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
      <ModalAlert
        controlEmisionDate={companySelected?.controlEmision?.fecha_cert_inv}
        isOpen={isOpenModalAlert}
        onClose={() => setIsOpenModalAlert(false)}
        onOk={() => setIsOpenModalAlert(false)}
      />
    </div>
  );
}
