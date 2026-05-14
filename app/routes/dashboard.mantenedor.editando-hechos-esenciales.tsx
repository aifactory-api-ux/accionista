import { useNavigate, useSearchParams } from "@remix-run/react";
import { IconCircleX } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Skeleton from "react-loading-skeleton";
import {
  useGetEssentialFactsById,
  useUpdateEssentialFacts,
} from "~/api/EssentialFacts.api";
import { useGetSLDividendPaymentDate } from "~/api/DividendPaymentDate.api";
import { DIRECTUS_URL } from "~/api/_request";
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

export default function EditandoHechoEsencialPage() {
  const form = useForm();
  const updateEssentialFacts = useUpdateEssentialFacts();
  const getSLDividendPaymentDate = useGetSLDividendPaymentDate();
  const getEssentialFactById = useGetEssentialFactsById();
  const [fileName, setFileName] = useState("");
  const [fileUrlPreview, setFileUrlPreview] = useState("");
  const [loadingSkeleton, setLoadingSkeleton] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const queryParams = useSearchParams();
  const id = queryParams[0].get("id");
  const navigate = useNavigate();
  const [isOpenModalChangeSuccess, setIsOpenModalChangeSuccess] =
    useState(false);

  const onSubmit = (data: any) => {
    const formData = new FormData();
    formData.append("id", id as string);
    formData.append("empresa", data.empresa);
    formData.append(
      "fecha_documento",
      dayjs(data.fecha_documento).format("YYYY-MM-DD"),
    );
    formData.append("titulo", data.titulo);
    data.file && formData.append("file", data.file);
    updateEssentialFacts.execute({
      headers: {
        "Content-Type": "multipart/form-data",
      },
      data: formData,
    });
  };

  const fecha_documento = form.watch("fecha_documento");
  const file = form.watch("file");

  const handleFileChange = (file: File | null) => {
    if (file) {
      setFileName(file.name);
      form.setValue("file", file);
    } else {
      setFileName("");
    }
  };

  const handleClickCancel = () => {
    form.reset();
    updateEssentialFacts.reset();
    setFileName("");
    navigate("/dashboard/mantenedor/hechos-esenciales");
  };

  useEffect(() => {
    if (isMounted) {
      setLoadingSkeleton(false);
    } else {
      setIsMounted(true);
    }
  }, [isMounted]);

  useEffect(() => {
    getSLDividendPaymentDate.execute({});
    getEssentialFactById.execute({
      params: {
        id,
      },
    });
  }, []);

  const documentURL = useMemo(() => {
    if (fileUrlPreview) return fileUrlPreview;
    const archivoId = getEssentialFactById.data?.archivo?.id;
    if (archivoId) return `${DIRECTUS_URL}/assets/${archivoId}`;
    return "";
  }, [fileUrlPreview, getEssentialFactById.data]);

  useEffect(() => {
    if (file) {
      const fileUrl = URL.createObjectURL(file);
      setFileUrlPreview(fileUrl);
    }
  }, [file]);

  useEffect(() => {
    if (getEssentialFactById.data && getSLDividendPaymentDate.data) {
      const data = getEssentialFactById.data;
      const empresaMatch = getSLDividendPaymentDate.data.empresas?.find(
        (e: any) => e.label === data.emp,
      );
      form.reset({
        empresa: empresaMatch?.value ?? "",
        fecha_documento: data.fecha_documento
          ? dayjs(data.fecha_documento).toDate()
          : null,
        titulo: data.titulo,
      });
      setFileName(
        data.archivo?.filename_download || data.archivo?.filename || "",
      );
    }
  }, [getEssentialFactById.data, getSLDividendPaymentDate.data]);

  useEffect(() => {
    if (updateEssentialFacts.success && updateEssentialFacts.isConsulted) {
      setIsOpenModalChangeSuccess(true);
    }
  }, [updateEssentialFacts.success && updateEssentialFacts.isConsulted]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Editando Hecho Esencial
      </h1>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-[24px] mt-[16px] grid grid-cols-1 md:grid-cols-10">
          <SimpleSelect
            options={getSLDividendPaymentDate?.data?.empresas?.map(
              (item: any) => ({
                cod: item?.value,
                val: item?.label,
              }),
            )}
            title="Empresa"
            defaultValue="Seleccionar empresa"
            floatError
            classes="md:col-span-6"
            hasError={form.formState.errors.empresa}
            {...form.register("empresa", {
              required: "Este campo es requerido",
            })}
          />
          <SimpleDatePicker
            classes="md:col-span-4"
            defaultValue="dd/mm/aaaa"
            title="Fecha Documento"
            value={fecha_documento}
            hasError={form.formState.errors.fecha_documento}
            floatError
            maxDate={new Date()}
            onSelect={(date) => form.setValue("fecha_documento", date)}
            {...form.register("fecha_documento", {
              required: "Este campo es requerido",
            })}
          />
          <SimpleInput
            classes="md:col-span-4"
            title="Título"
            placeholder="Título"
            hasError={form.formState.errors.titulo}
            {...form.register("titulo", {
              required: "Este campo es requerido",
            })}
          />
        </div>
        <div className="mt-[32px] flex flex-col md:flex-row items-center gap-4">
          {loadingSkeleton ? (
            <div className={`h-[52px] w-full md:w-[80%] mb-[4px]`}>
              <Skeleton width="100%" height={52} borderRadius={8} />
            </div>
          ) : (
            <InputFile
              classes="w-full md:w-[80%]"
              hasError={form.formState.errors.file}
              floatError
              fileName={fileName}
              onChangeFile={handleFileChange}
            />
          )}
          <div className="w-full md:w-[10%] min-w-[116px]">
            <Button
              type="button"
              onClick={handleClickCancel}
              rounded="xl"
              border
              disabled={updateEssentialFacts.loading}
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
              isLoading={updateEssentialFacts.loading}
              classes="w-full md:w-[10%]  min-w-[116px] border-s-primary  h-[52px] bg-s-primary cursor-pointer"
            >
              <div className="flex gap-2 text-white">
                <p className="font-bold">Guardar</p>
              </div>
            </Button>
          )}
        </div>
      </form>
      {documentURL && (
        <iframe
          className="w-full h-[500px] mt-8"
          typeof="application/pdf"
          src={documentURL}
        ></iframe>
      )}
      <ModalChangeSuccess
        isOpen={isOpenModalChangeSuccess}
        onClose={() => setIsOpenModalChangeSuccess(false)}
        onOk={() => {
          setIsOpenModalChangeSuccess(false);
          form.reset();
          updateEssentialFacts.reset();
          setFileName("");
          navigate("/dashboard/mantenedor/hechos-esenciales");
        }}
      />
    </div>
  );
}
