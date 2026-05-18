import {
  IconCircleXFilled,
  IconClock,
  IconMail,
  IconMapPin,
  IconPhone,
} from "@tabler/icons-react";
import { useEffect } from "react";
import { GenericRequestObject } from "~/api/_request";
import { useGetContactInformation } from "~/store/dashboard.api";
import Button from "~/UI/atoms/Button/Button";

export const ModalContact = ({ isOpen, onClose }) => {
  const getContactInformation =
    useGetContactInformation() as GenericRequestObject;

  useEffect(() => {
    getContactInformation.execute({ id: "HORARIOS_CONTACTO" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`${
        isOpen
          ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
          : "hidden"
      } flex justify-center items-center`}
      onMouseDownCapture={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div className="mx-[19px]  relative max-w-[570px] w-full h-full overflow-hidden max-h-[679px] lg:max-h-[605px] overflow-y-auto bg-white border-1 border-[#134A80] rounded-2xl p-6 text-[#374151]">
        <div className="sticky top-0 bg-white z-10 w-full flex justify-end">
          <Button onClick={() => onClose()} classes="absolute -top-5 -right-8">
            <IconCircleXFilled size={24} />
          </Button>
        </div>
        <div className="flex flex-col justify-center items-start gap-4">
          <div className="text-lg text-[#1F2A37] font-[600]">
            Subgerencia de Acciones de SerCor S.A. está ubicada en:
          </div>
          <div className="text-[#134A80] flex gap-2 font-[700]">
            <IconMapPin size={24} className="text-[#134A80]" />
            Dirección
          </div>
          <p className="text-sm">
            Av. El Golf 140, piso 1.
            <br />
            Las Condes, Santiago, Chile
          </p>
          <div className="text-[#134A80] flex gap-2 font-[700]">
            <IconClock size={24} className="text-[#134A80]" />
            Horarios de atención
          </div>
          <div>
            <div
              className="text-sm"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
              dangerouslySetInnerHTML={{
                __html: getContactInformation.data?.data?.[0]?.valor,
              }}
            />
            <b className="mt-4 block text-sm">
              Recepción de traspasos de Corredoras:
            </b>

            <div
              className="text-sm"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
              dangerouslySetInnerHTML={{
                __html: getContactInformation.data?.data?.[1]?.valor,
              }}
            />
          </div>
          <div className="text-[#134A80] flex gap-2 font-[700]">
            <IconPhone size={24} className="text-[#134A80]" />
            Teléfonos
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-sm">
              <b>Atención general:</b>{" "}
              <a href="tel:+56223646786">(+56) 2 2364 6786/82/83/84</a>
            </p>
            <p className="text-sm">
              <b>Atención traspasos:</b>{" "}
              <a href="tel:+56223646762">(+56) 2 2364 6762/72</a>
            </p>
            <p className="text-sm">
              <b>Atención dividendos:</b>{" "}
              <a href="tel:+56223646785">(+56) 2 2364 6785</a>
            </p>
            <p className="text-sm">
              <b>Atención legales:</b>{" "}
              <a href="tel:+56223646779">(+56) 2 2364 6779/94</a>
            </p>
            <p className="text-sm">
              <b>Supervisión Subgerencia Acciones:</b>{" "}
              <a href="tel:+56223646787">(+56) 2 2364 6787</a>
            </p>
          </div>
          <div className="text-[#134A80] flex gap-2 font-[700]">
            <IconMail size={24} className="text-[#134A80]" />
            Email
          </div>

          <a
            href="mailto:acciones@sercor.cl"
            className="text-sm underline text-s-primary"
          >
            acciones@sercor.cl
          </a>
        </div>
      </div>
    </div>
  );
};
