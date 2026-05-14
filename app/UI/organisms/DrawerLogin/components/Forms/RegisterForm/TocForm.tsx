import { FC, useEffect } from "react";
import "./styles.css";
import QRCode from "qrcode";

type TocFormProps = {
  rut?: string;
  rut2?: string;
  userType?: string;
  passport?: string;
  onClickSkip?: () => void
};

export const TocForm: FC<TocFormProps> = ({
  rut,
  passport,
  rut2,
  userType,
  onClickSkip,
}) => {
  useEffect(() => {
    QRCode.toCanvas(
      document.getElementById("qr"),
      `${location.protocol}//${
        location.host
      }/sovo-flow?rut=${rut}&userType=${userType}${
        rut2 ? `&rut2=${rut2}` : ""
      }${passport ? `&passport=${passport}` : ""}`,
      {
        width: 200,
      }
    );
  }, []);
  const skipToc = import.meta.env.VITE_SKIP_TOC === "true";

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
          skipToc && (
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
