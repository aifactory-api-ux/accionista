import { useSearchParams } from "@remix-run/react";
import { IconDownload, IconInfoCircle } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Skeleton from "react-loading-skeleton";
import {
  useGetEnlistment,
  useUpdateEnlistmentState,
} from "~/api/Enlistment.api";
import { useCreateInformeSovos, useGetInformeSovos } from "~/api/Sovos.api";
import Button from "~/UI/atoms/Button/Button";
import { IconCheckCircle } from "~/UI/atoms/Icons";
import { InputFile } from "~/UI/molecules";
import { onChangeRutFormat } from "~/utils";
import { formatEmail } from "~/utils/format-email";

const statusOptions = [
  {
    val: "Pendiente",
    cod: "pending",
    color: "#FDF6B2",
    textColor: "#723B13",
  },
  {
    val: "En Revision",
    cod: "reviewing",
    color: "#FFC23B",
  },
  {
    val: "Token expirado",
    cod: "expired",
    color: "#FFC23B",
  },
  {
    val: "En Espera de Información",
    cod: "waiting",
    color: "#1E429F",
    textColor: "#FFFFFF",
  },
  {
    val: "Aprobado",
    cod: "approved",
    color: "#2ECDA7",
    textColor: "#FFFFFF",
  },
  {
    val: "Rechazado",
    cod: "rejected",
    color: "#E35169",
    textColor: "#FFFFFF",
  },
  {
    val: "Finalizado",
    cod: "finished",
    color: "#6644FF",
    textColor: "#FFFFFF",
  },
  {
    val: "Finalizado",
    cod: "finish",
    color: "#6644FF",
    textColor: "#FFFFFF",
  },
];

const ModalApproveEnlistment = ({
  isOpen,
  onClose,
  onOk,
  isLoading,
  status,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOk: () => void;
  isLoading: boolean;
  status?: string;
}) => {
  const isApprove = status === "approved";
  const isWaiting = status === "waiting";
  const isRejected = status === "rejected";
  const message = isApprove
    ? "¿Está usted seguro que desea aprobar la solicitud de enrolamiento?"
    : isWaiting
    ? "¿Está usted seguro que desea modificar el estado de esta solicitud de enrolamiento?"
    : isRejected
    ? "¿Está usted seguro que desea rechazar la solicitud de enrolamiento?"
    : "";
  return (
    <div
      className={`${
        isOpen
          ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
          : "hidden"
      } flex justify-center items-center`}
    >
      <div className="mx-[19px]  relative max-w-[500px] w-full h-auto overflow-hidden max-h-[350px] lg:max-h-[300px] overflow-y-auto bg-white  rounded-2xl p-6 text-[#374151]">
        <div className="flex justify-center">
          <IconInfoCircle className="text-s-primary" size={58} />
        </div>
        <h1 className="text-2xl text-t-primary text-center font-[600] mt-6">
          {message}
        </h1>

        <div className="flex flex-col md:flex-row  mt-6 gap-4">
          <Button
            disabled={isLoading}
            onClick={onClose}
            classes="h-[42px] bg-white border border-s-primary text-s-primary hover:bg-s-primary hover:text-white w-full rounded-2xl cursor-pointer"
          >
            Cancelar
          </Button>
          <Button
            disabled={isLoading}
            isLoading={isLoading}
            onClick={onOk}
            classes="h-[42px] bg-s-primary text-white w-full rounded-2xl cursor-pointer"
          >
            Aceptar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const getUserEnlistment = useGetEnlistment();
  const createInformeSovos = useCreateInformeSovos();
  const getInformeSovos = useGetInformeSovos();
  const [currentData, setCurrentData] = useState();
  const updateEnlistmentState = useUpdateEnlistmentState();
  const searchParams = useSearchParams();
  const [modalConfirmChangeState, setModalConfirmChangeState] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [changeStatus, setChangeStatus] = useState("");
  const id = searchParams[0].get("id");
  const rut = searchParams[0].get("rut");
  const rut2 = searchParams[0].get("rut2");
  const type = searchParams[0].get("type");
  const isAgent = type === "corredor";
  const isPending = currentData?.data?.status === "pending";
  const isWaiting = currentData?.data?.status === "waiting";
  const allowedStatuses = [
    "pending",
    "expired",
    "approved",
    "finished",
    "finish",
    "rejected",
  ];
  const [fileName, setFileName] = useState("");
  const [loadingSkeleton, setLoadingSkeleton] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const form = useForm();
  const confirmChangeState = () => {
    updateEnlistmentState.execute({
      data: {
        id: currentData?.data?.id,
        status: changeStatus,
      },
      onSuccess: () => {
        getUserEnlistment.execute({
          params: {
            id,
            rut,
            rut2,
            type,
          },
          onSuccess: (resp) => setCurrentData(resp),
        });
      },
      onFinal() {
        setModalConfirmChangeState(false);
      },
    });
  };

  const onClickStatus = (status: string) => {
    setChangeStatus(status);
    setModalConfirmChangeState(true);
  };

  const handleFileChange = (file: File | null) => {
    if (file) {
      setFileName(file.name);
      form.setValue("file", file);
    } else {
      setFileName("");
    }
  };

  const handleSubmit = () => {
    const data = form.getValues();
    const formData = new FormData();

    if (!data.file) return;
    formData.append("file", data.file);
    formData.append("rut", rut || "");
    formData.append("token", getUserEnlistment?.data?.sovos?.token || "");

    createInformeSovos.execute({
      headers: {
        "Content-Type": "multipart/form-data",
      },
      data: formData,
    });
    // Aquí puedes manejar la lógica para subir el archivo al servidor
  };

  const currentStatus = useMemo(
    () => statusOptions.find((item) => item.cod === currentData?.data?.status),
    [currentData],
  );

  const isDiferentEmail =
    currentData?.data?.email?.trim().toLowerCase() !==
    currentData?.data?.data?.email_accionista?.trim().toLowerCase();

  const isApproved = currentData?.data?.status === "approved";

  useEffect(() => {
    getUserEnlistment.execute({
      params: {
        id,
        rut,
        rut2,
        type,
      },
      onSuccess: (resp) => setCurrentData(resp),
    });

    return () => {
      getUserEnlistment.reset();
      createInformeSovos.reset();
      getInformeSovos.reset();
      updateEnlistmentState.reset();
      setCurrentData(undefined);
      setFileName("");
      form.reset();
      setModalConfirmChangeState(false);
      setChangeStatus("");
    };
  }, [id, rut, rut2, type]);

  useEffect(() => {
    if (getUserEnlistment.data?.sovos?.token) {
      getInformeSovos.execute({
        params: {
          rut,
          token: getUserEnlistment?.data?.sovos?.token || "",
        },
      });
    }
  }, [getUserEnlistment]);

  useEffect(() => {
    if (isMounted) {
      setLoadingSkeleton(false);
    } else {
      setIsMounted(true);
    }
  }, [isMounted]);

  useEffect(() => {
    if (createInformeSovos?.data?.archivo || getInformeSovos?.data?.archivo) {
      const url =
        createInformeSovos?.data?.archivo || getInformeSovos?.data?.archivo;
      setPdfUrl(url);
    } else {
      setPdfUrl("");
    }
  }, [createInformeSovos, getInformeSovos]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="px-[20px] md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Visualizando Solicitud de Enrolamiento
      </h1>
      <div className="text-xl font-bold mt-4">Estado</div>
      <div className="flex items-center gap-2 my-4">
        <div
          className="text-center rounded-md font-[500] w-max"
          style={{
            backgroundColor: currentStatus?.color,
            color: currentStatus?.textColor ?? "#000",
            padding: "4px 8px",
            borderRadius: "4px",
          }}
        >
          {currentStatus?.val}
        </div>
        {currentData?.data?.sovos_status === "error" && (
          <div
            className="text-center rounded-md font-[500] w-max"
            style={{
              backgroundColor: "#FDE8E8",
              color: "#C81E1E",
              padding: "4px 8px",
              borderRadius: "4px",
            }}
          >
            Error de Sovos
          </div>
        )}
      </div>

      {isAgent && (
        <h1 className="text-center lg:text-left text-xl lg:text-2xl font-bold text-[#134A80] mb-4">
          Accionista
        </h1>
      )}
      <div className="grid lg:grid-cols-2 xl:grid-cols-3 grid-cols-1 gap-4 gap-y-[24px]">
        <div className="flex flex-col">
          <span className="text-sm font-medium">Nombre</span>
          <span className="text-lg text-[#9CA3AF]">
            {currentData?.data?.data?.nombre_accionista ?? "-"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">RUT</span>
          <span className="text-lg text-[#9CA3AF]">
            {onChangeRutFormat(
              currentData?.data?.rut2 || currentData?.data?.rut,
              12,
            )}{" "}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">Domicilio</span>
          <span className="text-lg text-[#9CA3AF]">
            {currentData?.data?.data?.direccion_accionista ?? "-"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">Comuna</span>
          <span className="text-lg text-[#9CA3AF]">
            {currentData?.data?.data?.comuna_accionista ?? "-"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">Ciudad</span>
          <span className="text-lg text-[#9CA3AF]">
            {currentData?.data?.data?.ciudad_accionista ?? "-"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">Email</span>
          <span className="text-lg text-[#9CA3AF]">
            {isAgent
              ? formatEmail(currentData?.data?.data?.email_accionista) ?? "-"
              : formatEmail(currentData?.data?.email) ?? "-"}
          </span>
          {!isAgent && (
            <div>
              {isDiferentEmail ? (
                <span className="bg-[#FDE8E8] font-semibold  text-[#C81E1E] w-max px-2 rounded-md">
                  El email es diferente al del sistema
                </span>
              ) : (
                currentData?.data?.email && (
                  <div className="flex font-semibold items-center gap-2 bg-[#DEF7EC] text-[#046C4E] w-max px-2 rounded-md">
                    <IconCheckCircle /> Email validado correctamente
                  </div>
                )
              )}
            </div>
          )}
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">Tipo de usuario</span>
          <span className="text-lg text-[#9CA3AF]">
            {currentData?.data?.data?.tipo_accionista ?? "-"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">
            Fecha solicitud enrolamiento
          </span>
          <span className="text-lg text-[#9CA3AF]">
            {dayjs(currentData?.data?.date_created).format("DD/MM/YYYY")}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">Es extranjero</span>
          <span className="text-lg text-[#9CA3AF]">
            {currentData?.data?.extranjero ? "Sí" : "No"}
          </span>
        </div>
        {currentData?.data?.n_pasaporte && (
          <div className="flex flex-col">
            <span className="text-sm font-medium">N° Pasaporte</span>
            <span className="text-lg text-[#9CA3AF]">
              {currentData?.data?.n_pasaporte}
            </span>
          </div>
        )}
      </div>
      {isAgent && (
        <h1 className="text-center lg:text-left text-xl lg:text-2xl font-bold text-[#134A80] mt-8 mb-4">
          Apoderado
        </h1>
      )}
      {isAgent && (
        <div className="grid lg:grid-cols-2 xl:grid-cols-3 grid-cols-1 gap-4 gap-y-[24px]">
          <div className="flex flex-col">
            <span className="text-sm font-medium">Nombre</span>
            <span className="text-lg text-[#9CA3AF]">
              {currentData?.data?.data?.nombre_corredor ?? "-"}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">RUT</span>
            <span className="text-lg text-[#9CA3AF]">
              {onChangeRutFormat(currentData?.data?.rut, 12)}{" "}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Email</span>
            <span className="text-lg text-[#9CA3AF]">
              {formatEmail(currentData?.data?.email) || "-"}
            </span>
            {isDiferentEmail ? (
              <span className="bg-[#FDE8E8] font-semibold  text-[#C81E1E] w-max px-2 rounded-md">
                El email es diferente al del sistema
              </span>
            ) : (
              currentData?.data?.email && (
                <div className="flex font-semibold items-center gap-2 bg-[#DEF7EC] text-[#046C4E] w-max px-2 rounded-md">
                  <IconCheckCircle /> Email validado correctamente
                </div>
              )
            )}
          </div>
        </div>
      )}

      <div className="flex justify-between md:flex-row flex-col mt-8">
        <div>
          <Button
            type="button"
            rounded="xl"
            onClick={() => history.back()}
            border
            classes={`h-[52px] border-[#1A56DB] w-full md:max-w-[130px] cursor-pointer mt-6`}
          >
            <div className="flex gap-2 text-[#1A56DB]">
              <p className="font-bold">Volver atrás</p>
            </div>
          </Button>
        </div>
        <div className="flex md:gap-4 md:flex-row flex-col">
          {!isApproved && (isPending || isWaiting) && (
            <Button
              type="button"
              rounded="xl"
              border
              onClick={() => onClickStatus("rejected")}
              classes={`h-[52px] bg-[#E02424] md:max-w-[130px] cursor-pointer mt-6`}
            >
              <div className="flex gap-2 text-white">
                <p className="font-bold">Rechazar</p>
              </div>
            </Button>
          )}

          {currentData?.data?.email && !isApproved && isPending && (
            <Button
              type="button"
              rounded="xl"
              onClick={() => onClickStatus("waiting")}
              border
              classes={`h-[52px] bg-[#1A56DB] cursor-pointer mt-6`}
            >
              <div className="flex gap-2 text-white">
                <p className="font-bold">En espera de información</p>
              </div>
            </Button>
          )}

          {currentData?.data?.email &&
            !isApproved &&
            (isPending || isWaiting) && (
              <Button
                type="button"
                rounded="xl"
                border
                onClick={() => onClickStatus("approved")}
                classes={`h-[52px] bg-[#33a64b] md:max-w-[130px] cursor-pointer mt-6`}
              >
                <div className="flex gap-2 text-white">
                  <p className="font-bold">Aprobado</p>
                </div>
              </Button>
            )}
        </div>
      </div>
      {getUserEnlistment?.data?.sovos?.token && (
        <h1 className="text-center lg:text-left text-xl lg:text-2xl font-bold text-[#134A80] mt-8 mb-4">
          Informe de TOC
        </h1>
      )}
      {getUserEnlistment?.data?.sovos?.token && (
        <div className="text-xl font-bold mt-4">
          <span className="text-[#134A80] "> Código de verificación: </span>{" "}
          {getUserEnlistment?.data?.sovos?.token}
        </div>
      )}
      {pdfUrl && (
        <div>
          <iframe
            src={pdfUrl}
            width="100%"
            height="350px"
            title="PDF Preview"
            className="mt-8 h-[185px] md:h-[350px] "
            style={{ border: "none" }}
          ></iframe>
        </div>
      )}

      {getUserEnlistment?.data?.sovos?.token && (
        <div className="flex lg:items-center gap-4 mt-8 lg:flex-row flex-col w-full justify-between">
          <div>
            <Button
              type="button"
              rounded="xl"
              border
              classes={`h-[54px] bg-s-primary cursor-pointer mt-6 w-max`}
              href="https://adn-digital.toc.ai/"
              target="_blank"
            >
              <div className="flex gap-2 text-white">
                <p className="font-bold">Visitar ADN Digital</p>
              </div>
            </Button>
          </div>
          <div>
            {!pdfUrl && (
              <div>
                <span>Subir archivo</span>
              </div>
            )}

            {loadingSkeleton && !pdfUrl ? (
              <div className={`h-[54px] w-full md:w-[100%] mb-[4px]`}>
                <Skeleton width="100%" height={52} borderRadius={8} />
              </div>
            ) : (
              !pdfUrl && (
                <InputFile
                  classes="w-full md:w-[100%]"
                  hasError={form.formState.errors.file}
                  floatError
                  fileName={fileName}
                  onChangeFile={handleFileChange}
                />
              )
            )}
          </div>
          {!pdfUrl && (
            <div className="flex items-center gap-4">
              <Button
                type="button"
                rounded="xl"
                border
                classes="w-full min-w-[116px] h-[54px] border-[#1A56DB] cursor-pointer mt-[24px]"
                onClick={() => {
                  form.reset();
                  setFileName("");
                  form.clearErrors();
                }}
              >
                <div className="flex gap-2 text-[#1A56DB]">
                  <p className="font-bold">Cancelar</p>
                </div>
              </Button>
              <Button
                type="button"
                rounded="xl"
                border
                classes={`h-[54px] min-w-[116px] bg-s-primary cursor-pointer mt-[24px]`}
                onClick={form.handleSubmit(handleSubmit)}
                isLoading={createInformeSovos.loading}
              >
                <div className="flex gap-2 text-white">
                  <p className="font-bold">Guardar</p>
                </div>
              </Button>
            </div>
          )}
          {pdfUrl && (
            <div className="w-full flex justify-end mt-[32px] md:mt-[16px]">
              <Button
                rounded="xl"
                type="button"
                border
                href={`${pdfUrl}?download`}
                target="_blank"
                classes="h-[48px] border-[#1A56DB] w-full md:max-w-[300px] cursor-pointer"
              >
                <div className="flex gap-2 text-[#1A56DB]">
                  <p className="font-bold">{"Descargar documento TOC"}</p>

                  <IconDownload size={24} />
                </div>
              </Button>
            </div>
          )}
        </div>
      )}

      <ModalApproveEnlistment
        isLoading={updateEnlistmentState?.loading}
        onOk={() => confirmChangeState()}
        onClose={() => setModalConfirmChangeState(false)}
        isOpen={modalConfirmChangeState}
        status={changeStatus}
      />
    </div>
  );
}
