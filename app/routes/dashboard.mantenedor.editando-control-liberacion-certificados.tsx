import { useNavigate, useSearchParams } from "@remix-run/react";
import { IconCircleX, IconDownload } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Skeleton from "react-loading-skeleton";
import {
  useGetCompanies,
  useGetControlEmisionCertificadosById,
  usePutControlEmisionCertificados,
} from "~/api/CertificateIssuanceControl";
import {
  useGetComunicationById,
  useSLComunications,
  useUpdateComunication,
} from "~/api/ShareholderCommunications.api";
import {
  useGetShareholdersMeetingDateById,
  useGetSLShareholdersMeetingDate,
  useUpdateShareholdersMeetingDate,
} from "~/api/ShareholdersMeetingDate.api";
import Button from "~/UI/atoms/Button/Button";
import SimpleDatePicker from "~/UI/atoms/DatePicker/DatePicket";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InputFile } from "~/UI/molecules";

const ModalChangeSuccess = ({
  isOpen,
  onClose,
  onOk,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOk: () => void;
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
        <IconCircleX
          className="text-t-primary absolute right-[12px] top-[12px] cursor-pointer"
          size={24}
          onClick={() => onClose()}
        />
        <div>
          <h1 className="text-2xl text-t-primary text-center font-[700] ">
            Cambios guardados con éxito
          </h1>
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

export default function EditandoControlLiberacionCertificados() {
  const form = useForm();
  const updateControlEmisionCertificados = usePutControlEmisionCertificados();
  const getCompanies = useGetCompanies();
  const getControlEmisionCertificadosById =
    useGetControlEmisionCertificadosById();
  const [loadingSkeleton, setLoadingSkeleton] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const queryParams = useSearchParams();
  const id = queryParams[0].get("id");
  const navigate = useNavigate();
  const [isOpenModalChangeSuccess, setIsOpenModalChangeSuccess] =
    useState(false);

  const onSubmit = (data: any) => {
    const payload = {
      id: id as string,
      cempre: data.empresa,
      year: data.year,
      fecha_cert_inv: data.fecha_cert_inv
        ? dayjs(data.fecha_cert_inv).format("YYYY-MM-DD")
        : null,
      fecha_cert_trib: data.fecha_cert_trib
        ? dayjs(data.fecha_cert_trib).format("YYYY-MM-DD")
        : null,
    };
    updateControlEmisionCertificados.execute({
      data: payload,
    });
    // Aquí puedes manejar el envío del formulario, como hacer una solicitud a la API
  };
  const fecha_cert_trib = form.watch("fecha_cert_trib");
  const fecha_cert_inv = form.watch("fecha_cert_inv");
  const year = form.watch("year");

  const handleClickCancel = () => {
    form.reset();
    updateControlEmisionCertificados.reset();
    navigate("/dashboard/mantenedor/control-liberacion-certificados");
  };

  useEffect(() => {
    if (isMounted) {
      setLoadingSkeleton(false);
    } else {
      setIsMounted(true);
    }
  }, [isMounted]);

  useEffect(() => {
    getCompanies.execute({});
    getControlEmisionCertificadosById.execute({
      params: {
        id,
      },
    });
  }, []);

  useEffect(() => {
    if (getControlEmisionCertificadosById.data) {
      const data = getControlEmisionCertificadosById.data;
      form.reset({
        empresa: data.cempre,
        fecha_cert_trib: data.fecha_cert_trib
          ? dayjs(data.fecha_cert_trib).toDate()
          : null,
        fecha_cert_inv: data.fecha_cert_inv
          ? dayjs(data.fecha_cert_inv).toDate()
          : null,
        year: data.year,
      });
    }
  }, [getControlEmisionCertificadosById.data]);

  useEffect(() => {
    if (
      updateControlEmisionCertificados.success &&
      updateControlEmisionCertificados.isConsulted
    ) {
      setIsOpenModalChangeSuccess(true);
    }
  }, [
    updateControlEmisionCertificados.success &&
      updateControlEmisionCertificados.isConsulted,
  ]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Editando Control Liberación Certificados
      </h1>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-[24px] mt-[16px] grid grid-cols-1 md:grid-cols-10">
          <SimpleInput
            classes="md:col-span-2"
            title="Año"
            type="number"
            placeholder="Año"
            autoComplete="off"
            hasError={form.formState.errors.year}
            disabled
            {...form.register("year")}
          />
          <SimpleSelect
            options={getCompanies?.data?.map((item: any) => ({
              cod: item?.cempre,
              val: item?.nombre,
            }))}
            title="Empresa"
            defaultValue="Seleccionar empresa"
            floatError
            classes="md:col-span-4"
            hasError={form.formState.errors.empresa}
            disabled
            {...form.register("empresa")}
          />

          <SimpleDatePicker
            classes="md:col-span-2"
            defaultValue="dd/mm/aaaa"
            title="Fecha Liberación Certificado Tributario"
            value={fecha_cert_trib}
            hasError={form.formState.errors.fecha_cert_trib}
            floatError
            isClearable
            maxDate={new Date(`31/12/${year}`)}
            onSelect={(date) => form.setValue("fecha_cert_trib", date)}
            {...form.register("fecha_cert_trib")}
          />
          <SimpleDatePicker
            classes="md:col-span-2"
            defaultValue="dd/mm/aaaa"
            title="Fecha Liberación Certificado Inversión"
            value={fecha_cert_inv}
            maxDate={new Date(`31/12/${year}`)}
            floatError
            isClearable
            hasError={form.formState.errors.fecha_cert_inv}
            onSelect={(date) => form.setValue("fecha_cert_inv", date)}
            {...form.register("fecha_cert_inv")}
          />
        </div>
        <div className="mt-[32px] flex flex-col md:flex-row items-center gap-4">
          <div className="w-full md:w-[10%] min-w-[116px]">
            <Button
              type="button"
              onClick={handleClickCancel}
              rounded="xl"
              border
              disabled={updateControlEmisionCertificados.loading}
              classes="w-full min-w-[116px] h-[52px] border-[#1A56DB] cursor-pointer"
            >
              <div className="flex gap-2 text-[#1A56DB]">
                <p className="font-bold">Cancelar</p>
              </div>
            </Button>
          </div>

          {loadingSkeleton ? (
            <div className="w-full md:w-[10%] min-w-[116px] h-[52px]">
              <Skeleton width="100%" height={52} borderRadius={8} />
            </div>
          ) : (
            <Button
              type="submit"
              rounded="xl"
              border
              isLoading={updateControlEmisionCertificados.loading}
              classes="w-full md:w-[10%]  min-w-[116px] border-s-primary  h-[52px] bg-s-primary cursor-pointer"
            >
              <div className="flex gap-2 text-white">
                <p className="font-bold">Guardar</p>
              </div>
            </Button>
          )}
        </div>
      </form>

      <ModalChangeSuccess
        isOpen={isOpenModalChangeSuccess}
        onClose={() => setIsOpenModalChangeSuccess(false)}
        onOk={() => {
          setIsOpenModalChangeSuccess(false);
          form.reset();
          updateControlEmisionCertificados.reset();
          navigate("/dashboard/mantenedor/control-liberacion-certificados");
        }}
      />
    </div>
  );
}
