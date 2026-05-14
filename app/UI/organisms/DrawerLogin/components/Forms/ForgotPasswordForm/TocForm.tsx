import { FC, useEffect } from "react";
import "./styles.css";
import QRCode from "qrcode";

type TocFormProps = {
  rut?: string;
  rut2?: string;
  passport?: string;
  userType?: string;
  onClickSkip?: () => void;
};

export const TocForm: FC<TocFormProps> = ({
  rut,
  rut2,
  passport,
  userType,
  onClickSkip,
}) => {
  useEffect(() => {
    QRCode.toCanvas(
      document.getElementById("qr"),
      `${location.protocol}//${location.host
      }/sovo-flow?rut=${rut}&userType=${userType}${rut2 ? `&rut2=${rut2}` : ""
      }&${passport ? `&passport=${passport}` : ""}&forgotPassword=true`,
      {
        width: 200,
      }
    );
  }, []);

  return (
    <div>
      <div className="mt-[24px]">
        <p className="text-s-primary text-base text-center">
          Para continuar con el{" "}
          <strong> proceso escanee el QR a continuación:</strong>
        </p>
        <div className="flex justify-center mt-[24px]">
          <canvas id="qr" className="m-auto w-[200px] h-[200px]" />
        </div>
        {
          import.meta.env.VITE_SKIP_TOC === "true" && (
            <div className="flex justify-center mt-6">
              <button
                onClick={onClickSkip}
                className="text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-5 py-2.5 text-center"
                type="button"
              >
                Saltar validación (Pruebas)
              </button>
            </div>
          )
        }
      </div>
    </div>
  );
};
