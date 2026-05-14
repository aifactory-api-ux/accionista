import { IconDownload, IconSearch } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useContext, useEffect, useMemo, useState } from "react";
import { type FieldValues, useForm } from "react-hook-form";
import {
  useGetInvestmentCertificatePatent,
  useGetInvestmentCertificatePatentInfo,
  useGetSLInvestmentCertificatePatent,
} from "~/api/InvestmentCertificatePantent.api";
import { AuthContext } from "~/contexts/ContextAuth";
import Button from "~/UI/atoms/Button/Button";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";

type SLInvestmentCertificatePatent = {
  cod: number;
  val: string;
  serie?: string | null;
  years: {
    año: number;
  }[];
  controlEmision?: {
    year: string;
    fecha_cert_inv: string | null;
  }[];
};

const ModalAlert = ({
  isOpen,
  onClose,
  onOk,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOk: () => void;
  controlEmisionDate?: string;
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
  const { handleSubmit, register, watch, formState, getValues } = useForm();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isOpenModalAlert, setIsOpenModalAlert] = useState(false);
  const {
    data: dataSLInvestmentCertificatePatent,
    execute: getSLInvestmentCertificatePatent,
    loading: isLoadSLInvestmentCertificatePatent,
  } = useGetSLInvestmentCertificatePatent();

  const {
    data: dataInvestmentCertificatePatent,
    execute: getInvestmentCertificatePatent,
    loading: isLoadInvestmentCertificatePatent,
  } = useGetInvestmentCertificatePatent();

  const {
    data: dataInvestmentCertificatePatentInfo,
    execute: getInvestmentCertificatePatentInfo,
    loading: isLoadInvestmentCertificatePatentInfo,
    success: isSuccessInvestmentCertificatePatentInfo,
  } = useGetInvestmentCertificatePatentInfo();

  const { currentUser } = useContext(AuthContext);

  const empValue = watch("emp");

  const companyOptions = useMemo(() => {
    if (!dataSLInvestmentCertificatePatent) return [];
    return (
      dataSLInvestmentCertificatePatent as SLInvestmentCertificatePatent[]
    ).map((item) => ({
      ...item,
      originalCod: item.cod,
      cod: `${item.cod}|${item.serie ?? ""}`,
      val: item.serie ? `${item.val} - Serie ${item.serie}` : item.val,
    }));
  }, [dataSLInvestmentCertificatePatent]);

  const companySelected = useMemo(
    () =>
      companyOptions.find((item: any) => item.cod === empValue) as
        | SLInvestmentCertificatePatent
        | undefined,
    [companyOptions, empValue],
  );

  const onSubmit = (data: FieldValues) => {
    const controlEmisionList = companySelected?.controlEmision;

    const generateCertificate = () => {
      const [realCod, serie] = data.emp
        ? String(data.emp).split("|")
        : ["", ""];

      getInvestmentCertificatePatentInfo({
        data: {
          rut: currentUser?.user?.rut_accionista,
          emp: realCod,
          serie: serie || null,
          year: data.year,
          type: "corredor",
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
    const fileName = `Certificado de inversion para patente municipal .pdf`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);

    // Para dispositivos móviles y navegadores que no soportan createObjectURL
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
      companyOptions?.find((item) => item.cod === empValue)
        ?.years as SLInvestmentCertificatePatent["years"]
    )?.sort((a, b) => b.año - a.año);
  }, [companyOptions, empValue]);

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
    currentUser?.user?.rut_accionista &&
      getSLInvestmentCertificatePatent({
        params: {
          accionista: currentUser?.user?.rut_accionista,
        },
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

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
      const [realCod, serie] = values.emp
        ? String(values.emp).split("|")
        : ["", ""];

      getInvestmentCertificatePatent({
        params: {
          rutAccionista: currentUser?.user?.rut_accionista,
          emp: realCod,
          serie: serie || null,
          year: values.year,
          type: "corredor",
        },
      });
    }
  }, [dataInvestmentCertificatePatentInfo, isEmptyCertificate]);

  return (
    <div className="pt-[54px] pl-[20px] pr-[20px] flex flex-col xl:pt-[62px] xl:pl-[66px] xl:pr-[49px] h-full">
      <h1 className="text-[24px] font-bold text-[#134A80] text-center mb-[54px] xl:text-start xl:mb-[32px] xl:text-[36px] xl:leading-[54px]">
        Certificado de inversión para patente municipal
      </h1>
      <form className="flex flex-col gap-4 " onSubmit={handleSubmit(onSubmit)}>
        <div className="flex items-end gap-[32px] flex-col  xl:flex-row xl:gap-[22px]">
          <SimpleSelect
            classes="w-[100%] xl:w-[70%]"
            title="Empresa"
            options={companyOptions}
            defaultValue="Seleccionar empresa"
            hasError={formState.errors.emp}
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
            title="Certificado de inversión para patente municipal"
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
            className="mt-8 h-[185px] md:min-h-[550px] h-[80%]"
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
        isOpen={isOpenModalAlert}
        onClose={() => setIsOpenModalAlert(false)}
        onOk={() => setIsOpenModalAlert(false)}
        controlEmisionDate={
          companySelected?.controlEmision?.find(
            (item: any) => String(item.year) === String(getValues("year")),
          )?.fecha_cert_inv ?? undefined
        }
      />
    </div>
  );
}
