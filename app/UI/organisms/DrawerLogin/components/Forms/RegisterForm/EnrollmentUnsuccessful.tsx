import {
  IconClock,
  IconMail,
  IconMapPin,
  IconPhone,
} from "@tabler/icons-react";
import { useEffect } from "react";
import { GenericRequestObject } from "~/api/_request";
import { useGetContactInformation } from "~/store/dashboard.api";
import Button from "~/UI/atoms/Button/Button";

export const EnrollmentUnsuccessful = ({
  onClickTryAgain,
  currentEnrollmentAttemps = 0,
  errorMessage,
}: {
  onClickTryAgain?: () => void;
  currentEnrollmentAttemps?: number;
  errorMessage?: string;
}) => {
  const getContactInformation =
    useGetContactInformation() as GenericRequestObject;

  useEffect(() => {
    getContactInformation.execute({ id: "HORARIOS_CONTACTO" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="w-full">
      <h2 className="text-t-primary text-2xl font-bold text-center">
        {errorMessage || "Enrolamiento no exitoso"}
      </h2>
      <p className="text-t-primary mt-4 text-base text-t-primary text-center">
        Contáctenos por las siguientes vías
      </p>
      <div className=" max-w-[390px] m-auto mt-[29px]">
        <div>
          <div className="flex gap-2 mt-4 items-center">
            <IconMail className="text-s-primary" size={24} />
            <span className="text-s-primary text-base font-bold">Email</span>
          </div>
          <a
            className="text-t-primary text-sm hover:underline mt-4 block"
            href="mailto:acciones@sercor.cl"
          >
            acciones@sercor.cl
          </a>
        </div>

        <div>
          <div className="flex gap-2 mt-4">
            <IconPhone className="text-s-primary" size={24} />
            <span className="text-s-primary text-base font-bold">
              Teléfonos
            </span>
          </div>
          <div className="text-t-primary text-sm mt-4">
            <b> Atención general:</b> (+56) 2 2364 6786/82/83/84
          </div>
        </div>

        <div>
          <div className="flex gap-2 mt-4">
            <IconClock className="text-s-primary" size={24} />
            <span className="text-s-primary text-base font-bold">
              {" "}
              Horarios de atención
            </span>
          </div>
          <div className="mt-4">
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
        </div>

        <div>
          <div className="flex gap-2 mt-4">
            <IconMapPin className="text-s-primary" size={24} />
            <span className="text-s-primary text-base font-bold">
              Dirección
            </span>
          </div>
          <p className="text-t-primary text-sm mt-4">
            <span>Av. El Golf 140, piso 1.</span> <br />
            <span>Las Condes, Santiago, Chile</span>
          </p>
        </div>
        <div>
          {currentEnrollmentAttemps < 3 && (
            <Button
              onClick={onClickTryAgain}
              type="button"
              classes="h-[48px] text-s-primary w-full mb-4 hover:bg-s-primary hover:text-white mt-[24px] cursor-pointer"
              border
              rounded="xl"
            >
              Volver a intentar
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
