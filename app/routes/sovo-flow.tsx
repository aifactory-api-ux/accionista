import { useNavigate, useSearchParams } from "@remix-run/react";
import { useEffect, useState } from "react";
import {
  useCallbackRecoveryPassword,
  useGetSovoSession,
  usePostCallback,
} from "~/api";

const SovoFlow = () => {
  const getSovoSession = useGetSovoSession();
  const [isClient, setIsClient] = useState(false);
  const postCallback = usePostCallback();
  const recoveryPassword = useCallbackRecoveryPassword();
  const params = useSearchParams();
  const rut = params[0].get("rut") ?? null;
  const rut2 = params[0].get("rut2") ?? null;
  const userType = params[0].get("userType") ?? null;
  const forgotPassword = params[0].get("forgotPassword") ?? false;
  const passport = params[0].get("passport") ?? null;
  const navigate = useNavigate();

  useEffect(() => {
    getSovoSession.execute({
      params: {
        rut,
        type: "register",
      },
    });
  }, []);

  useEffect(() => {
    setIsClient(true);

    if (!isClient) return;

    if (!window) return;
    if (!document) return;
    if (!getSovoSession.data) return;
    const script = document.createElement("script");
    script.src =
      import.meta.env.VITE_SOVOS_SCRIPT_URL ||
      "https://sandbox-remoteid.toc.ai/auth_module_v2/src/auth_module.js";

    script.onload = () => {
      const sovoComponent = document.getElementById("sovo-component");
      if (sovoComponent) {
        AuthModule(sovoComponent, {
          authflow: getSovoSession.data.authType,
          authmodule_session: getSovoSession.data.session,
          modules_retry: 3,
          country: passport ? ["pass"] : ["chl"],
          client_audit: {
            transaction_id: getSovoSession.data.topic,
            id_user: passport || rut,
          },
          callback: (data) => {
            if (forgotPassword) {
              recoveryPassword.execute({
                data: {
                  ...data,
                  type: userType,
                  rut,
                  rut2,
                  passport,
                },
              });
            } else {
              postCallback.execute({
                data: {
                  ...data,
                  passport,
                  type: userType,
                  rut,
                  rut2,
                  step: "email-form",
                },
              });
            }
            navigate("/sovo-success");
          },
          error: (data) => {
            if (forgotPassword) {
              recoveryPassword.execute({
                data: {
                  ...data,
                  type: userType,
                  rut,
                  rut2,
                  passport,
                },
              });
            } else {
              postCallback.execute({
                data: {
                  ...data,
                  type: userType,
                  rut,
                  rut2,
                  passport,
                },
              });
            }
          },
        });
      }
    };
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, [isClient, getSovoSession.data]);

  if (!isClient) {
    return null;
  }

  return (
    <div className="bg-white h-screen flex flex-col justify-center items-center">
      <div className="m-auto max-w-[500px] w-full pt-[100px] px-4">
        <div id="sovo-component" />
      </div>
    </div>
  );
};

export default SovoFlow;
