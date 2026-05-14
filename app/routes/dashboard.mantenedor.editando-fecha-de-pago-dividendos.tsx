import { useNavigate, useSearchParams } from "@remix-run/react";
import { IconCircleX } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Skeleton from "react-loading-skeleton";
import {
  useGetDividendPaymentDateById,
  useGetSLDividendPaymentDate,
  useUpdateDividendPaymentDate,
} from "~/api/DividendPaymentDate.api";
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
export default function EditandoFechaPagoDividendoPage() {
  const form = useForm();
  const updateDividendPaymentDate = useUpdateDividendPaymentDate();
  const getSLDividendPaymentDate = useGetSLDividendPaymentDate();
  const getDividendPaymentById = useGetDividendPaymentDateById();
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
    formData.append(
      "fecha_cierre",
      dayjs(data.fecha_cierre).format("YYYY-MM-DD"),
    );
    formData.append("tipo_dividendo", data.tipo_dividendo);
    formData.append("descripcion", data.descripcion);
    data.file && formData.append("file", data.file);
    updateDividendPaymentDate.execute({
      headers: {
        "Content-Type": "multipart/form-data",
      },
      data: formData,
    });
    // Aquí puedes manejar el envío del formulario, como hacer una solicitud a la API
  };
  const fecha = form.watch("fecha");
  const fecha_cierre = form.watch("fecha_cierre");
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
    updateDividendPaymentDate.reset();
    setFileName("");
    navigate("/dashboard/mantenedor/fecha-de-pago-dividendos");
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
    getDividendPaymentById.execute({
      params: {
        id,
      },
    });
  }, []);

  const dividendDocumentURL = useMemo(() => {
    return (
      fileUrlPreview ||
      getDividendPaymentById.data?.documento.url.replace("?download", "")
    );
  }, [fileUrlPreview, getDividendPaymentById.data]);

  useEffect(() => {
    if (file) {
      const fileUrl = URL.createObjectURL(file);
      setFileUrlPreview(fileUrl);
    }
  }, [file]);

  useEffect(() => {
    if (getDividendPaymentById.data) {
      const data = getDividendPaymentById.data;
      form.reset({
        empresa: data.empresa,
        fecha: dayjs(data.fecha).toDate(),
        fecha_cierre: data.fecha_cierre
          ? dayjs(data.fecha_cierre).toDate()
          : null,
        tipo_dividendo: data.tipo_dividendo,
        descripcion: data.descripcion,
      });
      setFileName(data.documento.filename || "");
    }
  }, [getDividendPaymentById.data]);

  useEffect(() => {
    if (
      updateDividendPaymentDate.success &&
      updateDividendPaymentDate.isConsulted
    ) {
      setIsOpenModalChangeSuccess(true);
    }
  }, [
    updateDividendPaymentDate.success && updateDividendPaymentDate.isConsulted,
  ]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Editando fecha de pago dividendos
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
            classes="md:col-span-2"
            defaultValue="dd/mm/aaaa"
            title="Fecha de cierre"
            value={fecha_cierre}
            hasError={form.formState.errors.fecha_cierre}
            maxDate={fecha}
            withoutMaxDate={!fecha}
            floatError
            onSelect={(date) => form.setValue("fecha_cierre", date)}
            {...form.register("fecha_cierre", {
              required: "Este campo es requerido",
              validate: (value) => {
                const fechaJunta = form.getValues("fecha");
                if (fechaJunta && dayjs(value).isAfter(dayjs(fechaJunta))) {
                  return "La fecha de cierre no puede ser mayor a la fecha de pago";
                }
                return true;
              },
            })}
          />
          <SimpleDatePicker
            classes="md:col-span-2"
            defaultValue="dd/mm/aaaa"
            title="Fecha de pago"
            value={fecha}
            floatError
            minDate={fecha_cierre}
            withoutMaxDate
            hasError={form.formState.errors.fecha}
            onSelect={(date) => form.setValue("fecha", date)}
            {...form.register("fecha", {
              required: "Este campo es requerido",
              validate: (value) => {
                const fechaCierre = form.getValues("fecha_cierre");
                if (fechaCierre && dayjs(value).isBefore(dayjs(fechaCierre))) {
                  return "La fecha de pago no puede ser menor a la fecha de cierre";
                }
                return true;
              },
            })}
          />
          <SimpleSelect
            options={getSLDividendPaymentDate?.data?.tipoDividendos?.map(
              (item: any) => ({
                cod: item?.value,
                val: item?.label,
              }),
            )}
            classes="md:col-span-4"
            title="Tipo de dividendo"
            defaultValue="Seleccione un tipo de dividendo"
            hasError={form.formState.errors.tipo_dividendo}
            floatError
            {...form.register("tipo_dividendo", {
              required: "Este campo es requerido",
            })}
          />
          <SimpleInput
            classes="md:col-span-6"
            title="Descripción"
            placeholder="Descripción"
            hasError={form.formState.errors.descripcion}
            {...form.register("descripcion", {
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
              disabled={updateDividendPaymentDate.loading}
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
              isLoading={updateDividendPaymentDate.loading}
              classes="w-full md:w-[10%]  min-w-[116px] border-s-primary  h-[52px] bg-s-primary cursor-pointer"
            >
              <div className="flex gap-2 text-white">
                <p className="font-bold">Guardar</p>
              </div>
            </Button>
          )}
        </div>
      </form>
      {dividendDocumentURL && (
        <iframe
          className="w-full h-[500px] mt-8"
          typeof="application/pdf"
          src={dividendDocumentURL}
        ></iframe>
      )}
      <ModalChangeSuccess
        isOpen={isOpenModalChangeSuccess}
        onClose={() => setIsOpenModalChangeSuccess(false)}
        onOk={() => {
          setIsOpenModalChangeSuccess(false);
          form.reset();
          updateDividendPaymentDate.reset();
          setFileName("");
          navigate("/dashboard/mantenedor/fecha-de-pago-dividendos");
        }}
      />
    </div>
  );
}
