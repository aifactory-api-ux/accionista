import { IconDownload, IconSearch } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useContext, useEffect, useMemo, useState } from "react";
import { type FieldValues, useForm } from "react-hook-form";
import {
  useGetSLTaxCertificate,
  useGetTaxCertificate,
} from "~/api/TaxCertificate.api";
import { AuthContext } from "~/contexts/ContextAuth";
import Button from "~/UI/atoms/Button/Button";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";

type SLTaxCertificate = {
  year: string;
  empresas: {
    cod: number;
    val: string;
    controlEmision?: {
      year: string;
      fecha_cert_trib: string | null;
    }[];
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
            Aún no se encuentra disponible certificado tributario para el año
            seleccionado, estará disponible a contar del{" "}
            {dayjs(controlEmisionDate).format("DD/MM/YYYY")}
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
  const { handleSubmit, register, watch, formState } = useForm();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isOpenModalAlert, setIsOpenModalAlert] = useState(false);
  const { currentUser } = useContext(AuthContext);

  const year = watch("year");
  const emp = watch("emp");

  const slTaxCertificate = useGetSLTaxCertificate();
  const TaxCertificate = useGetTaxCertificate();

  const currentRutSii = useMemo(
    () =>
      slTaxCertificate.data?.find(
        (item: SLTaxCertificate) => item.year === year,
      )?.rutsii,
    [year],
  );

  const companyByYears = useMemo(() => {
    return (
      slTaxCertificate.data?.find(
        (item: SLTaxCertificate) => item.year === year,
      )?.empresas ?? []
    );
  }, [slTaxCertificate.data, year]);

  const years = useMemo(() => {
    return (
      slTaxCertificate.data?.map((item: SLTaxCertificate) => ({
        cod: item.year,
        val: item.year,
      })) ?? []
    );
  }, [slTaxCertificate.data]);

  const companySelected = useMemo(
    () =>
      companyByYears.find(
        (comp: SLTaxCertificate["empresas"][number]) =>
          String(comp.cod) === String(emp),
      ),
    [emp, companyByYears],
  );

  const controlEmisionDateForModal = useMemo(() => {
    const list = companySelected?.controlEmision;
    if (!list || !Array.isArray(list)) return undefined;
    return list.find(
      (item: { fecha_cert_trib: string | null; year: string }) =>
        String(item.year) === String(year),
    )?.fecha_cert_trib;
  }, [companySelected, year]);

  const onSubmit = (data: FieldValues) => {
    const controlEmisionList = companySelected?.controlEmision;

    const generateCertificate = () => {
      TaxCertificate.execute({
        params: {
          rutAccionista: currentRutSii,
          emp: data.emp,
          year: data.year,
        },
      });
    };

    if (!controlEmisionList || controlEmisionList.length === 0) {
      generateCertificate();
      return;
    }
    const controlEmisionForYear = controlEmisionList.find(
      (item: { fecha_cert_trib: string | null; year: string }) =>
        String(item.year) === String(data.year),
    );

    if (!controlEmisionForYear?.fecha_cert_trib) {
      generateCertificate();
      return;
    }

    const fechaCertTrib = controlEmisionForYear.fecha_cert_trib;

    if (!fechaCertTrib) {
      generateCertificate();
      return;
    }
    const now = dayjs();
    const controlEmisionDate = dayjs(fechaCertTrib);
    if (now.isBefore(controlEmisionDate)) {
      setIsOpenModalAlert(true);
      return;
    }

    generateCertificate();
  };

  const onClickDownload = () => {
    const link = document.createElement("a");
    link.href = pdfUrl as string;
    const currentEmp = companyByYears.find(
      (item: any) => item.cod === Number(emp),
    );
    const fileName = `Certificado Tributario ${year} ${currentEmp?.val}.pdf`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);

    // Para dispositivos móviles y navegadores que no soportan createObjectURL
    if ((navigator as any)?.msSaveOrOpenBlob) {
      (navigator as any).msSaveOrOpenBlob(
        new Blob([TaxCertificate.data]),
        fileName,
      );
    } else {
      link.click();
    }

    link.remove();
  };

  useEffect(() => {
    currentUser?.user?.rut &&
      slTaxCertificate.execute({
        params: {
          accionista: currentUser?.user?.rut_accionista,
        },
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  useEffect(() => {
    if (TaxCertificate.data) {
      const isBlobJson =
        (TaxCertificate.data as Blob).type === "application/json";

      if (isBlobJson) {
        setPdfUrl(null);
        return;
      }
      const url = window.URL.createObjectURL(
        new Blob([TaxCertificate.data], {
          type: "application/pdf",
        }),
      );

      setPdfUrl(url);
    }
  }, [TaxCertificate.data]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="px-[20px] md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Certificado tributario
      </h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col xl:flex-row gap-[24px] mt-[32px] items-end"
      >
        <SimpleSelect
          classes="w-full xl:w-[30%]"
          title="Año tributario"
          defaultValue="Seleccionar año"
          options={years}
          hasError={formState.errors.year}
          isLoading={slTaxCertificate.loading}
          floatError
          {...register("year", { required: "Este campo es requerido" })}
        />
        <SimpleSelect
          isLoading={slTaxCertificate.loading}
          classes="w-full xl:w-[70%]"
          title="Empresa"
          defaultValue="Seleccionar empresa"
          hasError={formState.errors?.emp}
          options={companyByYears}
          floatError
          {...register("emp", { required: "Este campo es requerido" })}
        />
        <Button
          skeleton={slTaxCertificate.loading}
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

      {!TaxCertificate.loading && TaxCertificate.success && !pdfUrl && (
        <InfoBox
          className="mt-8"
          title="Certificado tributario"
          message={`El accionista no posee certificado tributario en la empresa y periodo seleccionados.`}
        />
      )}
      {TaxCertificate.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {!TaxCertificate.loading && pdfUrl && (
        <iframe
          src={pdfUrl}
          width="100%"
          height="350px"
          title="PDF Preview"
          className="mt-8 h-[185px] md:h-[350px] "
          style={{ border: "none" }}
        ></iframe>
      )}

      {!TaxCertificate.loading && pdfUrl && (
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

      <div className="mt-8">
        <p className="text-t-primary text-sm">
          <span>
            En caso de requerir certificados de años tributarios previos al
            AT2021; debe proceder a efectuar la solicitud al correo electrónico
          </span>
          <a
            href="mailto:acciones@sercor.cl"
            className="text-s-primary font-bold underline"
          >
            {" "}
            acciones@sercor.cl
          </a>
        </p>
      </div>
      <ModalAlert
        controlEmisionDate={controlEmisionDateForModal}
        isOpen={isOpenModalAlert}
        onClose={() => setIsOpenModalAlert(false)}
        onOk={() => setIsOpenModalAlert(false)}
      />
    </div>
  );
}
