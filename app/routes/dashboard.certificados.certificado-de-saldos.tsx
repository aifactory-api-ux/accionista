import { Link, useSearchParams } from "@remix-run/react";
import { IconChevronLeft, IconDownload } from "@tabler/icons-react";
import { useContext, useEffect, useState } from "react";
import { useGetConsultationBalance } from "~/api/ConsultationBalance";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import Button from "~/UI/atoms/Button/Button";
import { InfoBox } from "~/UI/molecules";

export default function App() {
  const { data, execute, loading, reset } = useGetConsultationBalance();
  const { currentUser } = useContext(AuthContext);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const params = useSearchParams();
  const accionista = params[0].get("accionista") ?? null;
  const accionistaFullName = params[0].get("full_name") ?? null;
  const isGetFromAgent = params[0].get("isFromGetAgent") === "true";
  const apoderado = params[0].get("apoderado") ?? null;
  const isFromThirdView = params[0].get("isFromThirdView") === "true";
  const onClickDownload = () => {
    const link = document.createElement("a");
    link.href = pdfUrl as string;
    const fileName = `Certificado de saldo.pdf`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);

    // Para dispositivos móviles y navegadores que no soportan createObjectURL
    if ((navigator as any)?.msSaveOrOpenBlob) {
      (navigator as any).msSaveOrOpenBlob(new Blob([data]), fileName);
    } else {
      link.click();
    }

    link.remove();
  };

  useEffect(() => {
    if (currentUser.user.rut || accionista) {
      execute({
        params: {
          rutAccionista: accionista ?? currentUser.user.rut,
        },
        onSuccess: (res) => {
          const isBlobJson = (res.data as Blob).type === "application/json";

          if (isBlobJson) {
            setPdfUrl(null);
            return;
          }
          const url = window.URL.createObjectURL(
            new Blob([res.data], {
              type: "application/pdf",
            }),
          );

          setPdfUrl(url);
        },
      });
    }
  }, [currentUser.user, accionista]);

  useEffect(() => {
    return () => {
      reset();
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
        Certificado de saldo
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
      <div className="flex flex-col gap-4 mt-8">
        {loading && (
          <div className="mt-8 flex justify-center">
            <div className="loader"></div>
          </div>
        )}
        {pdfUrl && !loading && (
          <iframe
            title="Certificado de saldos"
            src={pdfUrl}
            className="w-full h-[60vh]"
          />
        )}
        {pdfUrl && (
          <div className="w-full flex justify-end">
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
    </div>
  );
}
