import { useNavigate, useSearchParams } from "@remix-run/react";
import { IconCircleX } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Skeleton from "react-loading-skeleton";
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

export default function EditandoComunicadosAlAccionista() {
  const form = useForm();
  const updateComunications = useUpdateComunication();
  const getSLComunications = useSLComunications();
  const getComunicationById = useGetComunicationById();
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
    formData.append("fecha", dayjs(data.fecha).format("YYYY-MM-DD"));
    formData.append("title", data.title);
    data.file && formData.append("file", data.file);
    updateComunications.execute({
      headers: {
        "Content-Type": "multipart/form-data",
      },
      data: formData,
    });
    // Aquí puedes manejar el envío del formulario, como hacer una solicitud a la API
  };
  const fecha = form.watch("fecha");
  const file = form.watch("file");

  const handleFileChange = (file: File | null) => {
    if (file) {
      setFileName(file.name);
      form.setValue("file", file);
      // Aquí puedes manejar el archivo seleccionado, como subirlo a un servidor
    } else {
      setFileName("");
    }
  };

  const handleClickCancel = () => {
    form.reset();
    updateComunications.reset();
    setFileName("");
    navigate("/dashboard/mantenedor/comunicados-al-accionista");
  };

  useEffect(() => {
    if (isMounted) {
      setLoadingSkeleton(false);
    } else {
      setIsMounted(true);
    }
  }, [isMounted]);

  useEffect(() => {
    getSLComunications.execute({});
    getComunicationById.execute({
      params: {
        id,
      },
    });
  }, []);

  const shareholderDocumentURL = useMemo(() => {
    return (
      fileUrlPreview ||
      getComunicationById.data?.documento.url.replace("?download", "")
    );
  }, [fileUrlPreview, getComunicationById.data]);

  useEffect(() => {
    if (file) {
      const fileUrl = URL.createObjectURL(file);
      setFileUrlPreview(fileUrl);
    }
  }, [file]);

  useEffect(() => {
    if (getComunicationById.data) {
      const data = getComunicationById.data;
      form.reset({
        empresa: data.empresa,
        fecha: dayjs(data.fecha).toDate(),
        title: data.title,
      });
      setFileName(data.documento.filename || "");
    }
  }, [getComunicationById.data]);

  useEffect(() => {
    if (updateComunications.success && updateComunications.isConsulted) {
      setIsOpenModalChangeSuccess(true);
    }
  }, [updateComunications.success && updateComunications.isConsulted]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Editando comunicados al accionista
      </h1>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-[24px] mt-[16px] grid grid-cols-1 md:grid-cols-10">
          <SimpleSelect
            options={getSLComunications?.data?.empresas?.filter((item: any) => item.label !== 'Todas').map((item: any) => ({
              cod: item?.value,
              val: item?.label,
            }))}
            title="Empresa"
            defaultValue="Seleccionar empresa"
            floatError
            classes="col-span-10 md:col-span-8"
            hasError={form.formState.errors.empresa}
            {...form.register("empresa", {
              required: "Este campo es requerido",
            })}
          />

          <SimpleDatePicker
            classes="col-span-10 md:col-span-2"
            defaultValue="dd/mm/aaaa"
            title="Fecha"
            value={fecha}
            floatError
            hasError={form.formState.errors.fecha}
            onSelect={(date) => form.setValue("fecha", date)}
            {...form.register("fecha", {
              required: "Este campo es requerido",
            })}
          />
          <SimpleInput
            classes="col-span-10 md:col-span-4"
            title="Descripción"
            placeholder="Descripción"
            hasError={form.formState.errors.title}
            {...form.register("title", {
              required: "Este campo es requerido",
            })}
          />
          <div className="flex flex-col md:flex-row items-center gap-4 col-span-10 md:col-span-6">
            {loadingSkeleton ? (
              <div className={`h-[52px] w-full md:w-full mb-[4px]`}>
                <Skeleton width="100%" height={52} borderRadius={8} />
              </div>
            ) : (
              <div className="w-full">
                <div className="mb-[8px] text-sm">Subir archivo</div>
                <InputFile
                  classes="w-full md:w-full"
                  hasError={form.formState.errors.file}
                  floatError
                  fileName={fileName}
                  onChangeFile={handleFileChange}
                />
              </div>
            )}
          </div>
        </div>
        <div className="flex mt-[32px] gap-4 justify-end">
          <div className="w-full md:w-[10%] min-w-[116px] ">
            <Button
              type="button"
              onClick={handleClickCancel}
              rounded="xl"
              border
              disabled={updateComunications.loading}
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
              isLoading={updateComunications.loading}
              classes="w-full md:w-[10%]  min-w-[116px] border-s-primary  h-[52px] bg-s-primary cursor-pointer"
            >
              <div className="flex gap-2 text-white">
                <p className="font-bold">Guardar</p>
              </div>
            </Button>
          )}
        </div>
      </form>
      {shareholderDocumentURL && (
        <iframe
          title="Documento comunicado al accionista"
          className="w-full h-[500px] mt-8"
          typeof="application/pdf"
          src={shareholderDocumentURL}
        ></iframe>
      )}
      <ModalChangeSuccess
        isOpen={isOpenModalChangeSuccess}
        onClose={() => setIsOpenModalChangeSuccess(false)}
        onOk={() => {
          setIsOpenModalChangeSuccess(false);
          form.reset();
          updateComunications.reset();
          setFileName("");
          navigate("/dashboard/mantenedor/comunicados-al-accionista");
        }}
      />
    </div>
  );
}
