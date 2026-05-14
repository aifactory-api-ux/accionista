import { Link, useLocation } from "@remix-run/react";
import { IconChevronLeft } from "@tabler/icons-react";
import { useContext, useEffect, useMemo } from "react";
import { useShareholderRegistry } from "~/api/ShareholderConsultation";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import { InfoBox } from "~/UI/molecules";

const App = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const accionista = params.get("accionista");
  const accionistaFullName = params.get("full_name");
  const isGetFromAgent = params.get("isFromGetAgent") === "true";
  const shareholderRegistry = useShareholderRegistry();
  const apoderado = params.get("apoderado");
  const apoderadoName = params.get("apoderadoName");
  const { currentUser } = useContext(AuthContext);

  useEffect(() => {
    if (accionista) {
      shareholderRegistry.execute({
        params: {
          accionista,
        },
      });
    }
  }, [accionista]);

  const infoProperties = useMemo(() => {
    if (shareholderRegistry.data?.firma) {
      return {
        type: "success",
        message: "Se cuenta con registro de firma del apoderado (s)",
      };
    } else if (shareholderRegistry.data) {
      if (Number(shareholderRegistry.data.nmandatarios) > 0) {
        return {
          type: "warning",
          message:
            "No se cuenta con registro de firmas de la totalidad de apoderados",
        };
      } else {
        return {
          type: "error",
          message: "No se cuenta con registro de firma de apoderado (s)",
        };
      }
    }
  }, [shareholderRegistry.data]);

  const goBackUrl = useMemo(() => {
    const extraQueryStringsObject = {
      apoderado,
      apoderadoName,
    };

    const extraQueryStrings = Object.entries(extraQueryStringsObject)
      .filter(([_, value]) => value)
      .map(([key, value]) => `${key}=${value}`)
      .join("&");

    return isGetFromAgent
      ? `/dashboard/admin/consultas-apoderado-third?accionista=${accionista}&apoderadoName=${apoderadoName}&${extraQueryStrings}`
      : currentUser.user.rol === Role.ADMINISTRADOR
      ? `/dashboard/admin/consultas-accionistas?accionista=${accionista}&${extraQueryStrings}`
      : `/dashboard/consultas-accionistas?accionista=${accionista}&${extraQueryStrings}`;
  }, [isGetFromAgent]);

  useEffect(() => {
    return () => {
      shareholderRegistry.reset();
    };
  }, []);

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="flex items-center text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        <Link to={goBackUrl}>
          <div
            className="w-[24px] h-[24px] bg-[#134A80] flex items-center justify-center mr-[8px] rounded-md cursor-pointer"
            title="Volver"
          >
            <IconChevronLeft className="text-white" />
          </div>
        </Link>
        Registro de firma del accionista
      </h1>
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

      {!shareholderRegistry.loading && shareholderRegistry.data && (
        <InfoBox
          className="mt-[32px]"
          title="Registro de firma del accionista"
          message={infoProperties?.message ?? ""}
          type={infoProperties?.type as "success"}
        />
      )}
    </div>
  );
};

export default App;
