import { Link, useSearchParams } from "@remix-run/react";
import { IconChevronLeft, IconDownload, IconSearch } from "@tabler/icons-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { type FieldValues, useForm } from "react-hook-form";
import {
  useGetSLTaxCertificate57Bis,
  useGetTaxCertificate57Bis,
  usePostTaxCertificate57Bis,
} from "~/api/TaxCertificate57Bis.api";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import Button from "~/UI/atoms/Button/Button";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";

type SLTaxCertificate57Bis = {
  year: string;
  empresas: {
    cod: number;
    val: string;
  }[];
};

export default function App() {
  const { handleSubmit, register, watch, formState } = useForm();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const { currentUser } = useContext(AuthContext);
  const params = useSearchParams();
  const accionista = params[0].get("accionista") ?? null;
  const accionistaFullName = params[0].get("full_name") ?? null;
  const isGetFromAgent = params[0].get("isFromGetAgent") === "true";
  const apoderado = params[0].get("apoderado") ?? null;
  const isFromThirdView = params[0].get("isFromThirdView") === "true";

  const year = watch("year");
  const emp = watch("emp");

  const SLTaxCertificate57Bis = useGetSLTaxCertificate57Bis();
  const TaxCertificate57Bis = useGetTaxCertificate57Bis();
  const PostTaxCertificate57Bis = usePostTaxCertificate57Bis();

  const onSubmit = (data: FieldValues) => {
    PostTaxCertificate57Bis.execute({
      data: {
        rut: accionista ?? currentUser?.user?.rut,
        emp: data.emp,
        year: data.year,
      },
    });
  };

  const dataCompanies = useMemo(() => {
    return SLTaxCertificate57Bis?.data ?? [];
  }, [SLTaxCertificate57Bis.data]);

  const onClickDownload = () => {
    const link = document.createElement("a");
    link.href = pdfUrl as string;
    const currentEmp = (
      dataCompanies as SLTaxCertificate57Bis["empresas"]
    ).find((item) => item.cod === Number(emp));
    const fileName = `Certificado Tributario  Inversiones Nuevo 57 bis ${year} ${currentEmp?.val}.pdf`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);

    // Para dispositivos móviles y navegadores que no soportan createObjectURL
    if ((navigator as any)?.msSaveOrOpenBlob) {
      (navigator as any).msSaveOrOpenBlob(
        new Blob([TaxCertificate57Bis.data]),
        fileName,
      );
    } else {
      link.click();
    }

    link.remove();
  };

  const yearsByCompany = useMemo(() => {
    return (
      SLTaxCertificate57Bis.data?.find((item) => item.cod === Number(emp))
        ?.year ?? []
    );
  }, [SLTaxCertificate57Bis.data, emp]);

  useEffect(() => {
    (currentUser?.user?.rut || accionista) &&
      SLTaxCertificate57Bis.execute({
        params: {
          accionista: accionista ?? currentUser?.user?.rut,
        },
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, accionista]);

  useEffect(() => {
    if (PostTaxCertificate57Bis.success && PostTaxCertificate57Bis.data) {
      TaxCertificate57Bis.execute({
        params: {
          rutAccionista: accionista ?? currentUser?.user?.rut,
          emp: emp,
          year: year,
        },
      });
    }
  }, [PostTaxCertificate57Bis.data]);

  useEffect(() => {
    if (TaxCertificate57Bis.data) {
      const isBlobJson =
        (TaxCertificate57Bis.data as Blob).type === "application/json";

      if (isBlobJson) {
        setPdfUrl(null);
        return;
      }
      const url = window.URL.createObjectURL(
        new Blob([TaxCertificate57Bis.data], {
          type: "application/pdf",
        }),
      );
      setPdfUrl(url);
    }
  }, [TaxCertificate57Bis.data]);

  useEffect(() => {
    return () => {
      SLTaxCertificate57Bis.reset();
      TaxCertificate57Bis.reset();
      PostTaxCertificate57Bis.reset();
    };
  }, []);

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
        Certificado tributario inversiones nuevo 57 bis.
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
        className="flex flex-col xl:flex-row gap-[24px] mt-[32px] items-end"
      >
        <SimpleSelect
          isLoading={SLTaxCertificate57Bis.loading}
          classes="w-full xl:w-[70%]"
          title="Empresa"
          defaultValue="Seleccionar empresa"
          hasError={formState.errors?.emp}
          options={dataCompanies}
          floatError
          {...register("emp", { required: "Este campo es requerido" })}
        />
        <SimpleSelect
          classes="w-full xl:w-[30%]"
          title="Año tributario"
          defaultValue="Seleccionar año"
          options={yearsByCompany?.map((item) => ({
            cod: item,
            val: item,
          }))}
          hasError={formState.errors.year}
          isLoading={SLTaxCertificate57Bis.loading}
          floatError
          {...register("year", { required: "Este campo es requerido" })}
        />
        <Button
          skeleton={SLTaxCertificate57Bis.loading}
          type="submit"
          rounded="xl"
          border
          classes="w-full xl:w-[116px] h-[52px] border-[#1A56DB] cursor-pointer"
        >
          <div className="flex gap-2 text-[#1A56DB]">
            <p className="font-bold">Buscar</p>
            <IconSearch size={24} />
          </div>
        </Button>
      </form>

      {!TaxCertificate57Bis.loading &&
        !PostTaxCertificate57Bis.loading &&
        TaxCertificate57Bis.success &&
        !pdfUrl && (
          <InfoBox
            className="mt-8"
            title="Certificado tributario inversiones nuevo 57 bis."
            message={`El accionista no posee certificado tributario inversiones nuevo 57 bis. en la empresa y periodo seleccionados.`}
          />
        )}
      {(TaxCertificate57Bis.loading || PostTaxCertificate57Bis.loading) && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {!TaxCertificate57Bis.loading &&
        !PostTaxCertificate57Bis.loading &&
        pdfUrl && (
          <iframe
            src={pdfUrl}
            width="100%"
            height="350px"
            title="Certificado tributario inversiones nuevo 57 bis."
            className="mt-8 h-[185px] md:h-[350px] "
            style={{ border: "none" }}
          ></iframe>
        )}

      {!TaxCertificate57Bis.loading &&
        !PostTaxCertificate57Bis.loading &&
        pdfUrl && (
          <div className="w-full flex justify-end mt-[32px] md:mt-[16px]">
            <Button
              onClick={onClickDownload}
              rounded="xl"
              border
              classes="h-[48px] border-[#1A56DB] w-full md:max-w-[242px] cursor-pointer "
            >
              <div className="flex gap-2 text-[#1A56DB]">
                <p className="font-bold">{"Descargar certificado"}</p>

                <IconDownload size={24} />
              </div>
            </Button>
          </div>
        )}
    </div>
  );
}
