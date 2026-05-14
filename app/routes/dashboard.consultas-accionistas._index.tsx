import { Link, useLocation, useNavigate } from "@remix-run/react";
import { IconSearch } from "@tabler/icons-react";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetShareholderConsultation } from "~/api/ShareholderConsultation";
import { AuthContext } from "~/contexts/ContextAuth";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { InfoBox } from "~/UI/molecules";
import { onChangeRutFormat } from "~/utils";

type IForm = {
  rut: string;
};

type ShareholderConsultationResp = {
  have_corredor: number;
  xobservaciones: string;
  nrutac: string;
  cdigac: string;
  full_name: string;
  cestcii: string;
  ctiposoc: number;
  estado_civil: string;
  rut: string;
};

const ConsultasAccionistaPage = () => {
  const { register, handleSubmit, setValue, setError, formState } =
    useForm<IForm>();
  const { currentUser } = useContext(AuthContext);
  const [dataShareHolder, setDataShareHolder] =
    useState<ShareholderConsultationResp>();
  const shareholderConsultation = useGetShareholderConsultation();
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const accionista = params.get("accionista");

  const onSubmit = (values: IForm) => {
    const rut = values.rut.replace(/\./g, "");
    const rutSplit = rut.split("-");

    if (!rutSplit[0] || !rutSplit[1]) {
      setError("rut", {
        type: "manual",
        message: "RUT no valido",
      });
      return;
    }
    const searchParams = new URLSearchParams();
    searchParams.set("accionista", rut);
    navigate(`?${searchParams.toString()}`, { replace: true });
  };

  useEffect(() => {
    if (shareholderConsultation.data && !shareholderConsultation.data?.error) {
      const rut =
        shareholderConsultation.data[0]?.nrutac?.replace(/\./g, "") +
        "-" +
        shareholderConsultation.data[0]?.cdigac;
      setDataShareHolder({
        rut: rut,
        ...shareholderConsultation.data[0],
      });
    } else {
      setDataShareHolder(undefined);
    }
  }, [shareholderConsultation.data]);

  useEffect(() => {
    if (accionista) {
      setValue("rut", onChangeRutFormat(accionista, 12));
      shareholderConsultation.execute({
        params: {
          accionista,
        },
      });
    }
  }, [accionista]);

  useEffect(() => {
    if (currentUser.token && !currentUser.user?.is_corredor) {
      navigate("/dashboard");
    }
  }, [currentUser]);

  if (!currentUser?.user?.is_corredor) {
    return null;
  }

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        Consultas accionista
      </h1>
      {shareholderConsultation.data && !shareholderConsultation.data?.error && (
        <InfoBox
          className="mt-[28px]"
          title="Consultas accionista"
          message={
            <div>
              {"Consultando datos del accionista "}
              <b>{dataShareHolder?.full_name}</b>
            </div>
          }
          type="info"
        />
      )}
      {shareholderConsultation.data?.error && (
        <InfoBox
          className="mt-[28px]"
          title="Consultas accionista"
          message={shareholderConsultation.data?.error}
          type="error"
        />
      )}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 lg:grid-cols-[1fr_116px]  gap-[32px]  lg:gap-[24px] mt-[32px] items-end"
      >
        <SimpleInput
          classes="w-full"
          title="RUT"
          placeholder="00.000.000-0"
          floatHint
          hasError={formState.errors.rut}
          hint="El RUT debe ser sin puntos y con guion"
          {...register("rut", {
            onChange: (e) => {
              e.target.value = onChangeRutFormat(e.target.value, 12);
            },
            required: {
              value: true,
              message: "Campo requerido",
            },
          })}
        />
        <Button
          type="submit"
          rounded="xl"
          border
          classes="w-full h-[52px] border-[#1A56DB]"
        >
          <div className="flex gap-2 text-[#1A56DB]">
            <p className="font-bold">Buscar</p>
            <IconSearch size={24} />
          </div>
        </Button>
      </form>
      {shareholderConsultation.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {dataShareHolder && !shareholderConsultation.data?.error && (
        <div className="grid mt-[60px] grid-cols-1 lg:grid-cols-3 gap-y-[43px]">
          <div className="flex flex-col">
            <span className="text-sm font-medium">Nombre</span>
            <span className="text-lg text-[#9CA3AF]">
              {dataShareHolder?.full_name}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">RUT</span>
            <span className="text-lg text-[#9CA3AF]">
              {onChangeRutFormat(dataShareHolder?.rut || "", 12)}
            </span>
          </div>
        </div>
      )}

      {dataShareHolder && !shareholderConsultation.data?.error && (
        <>
          <div className="w-full h-[1px] border border-bor-primary my-[48px]" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-y-[43px]">
            <div className="flex flex-col">
              <span className="text-sm">Estado civil registrado</span>
              <span className="text-lg text-[#9CA3AF]">
                {dataShareHolder?.estado_civil || "-"}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm">Régimen</span>
              <span className="text-lg text-[#9CA3AF]">No aplica</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm">
                Mandatarios vigentes del accionista
              </span>
              <span className="text-lg text-[#9CA3AF]">
                {dataShareHolder?.have_corredor
                  ? "Si tiene mandatarios vigentes"
                  : "No tiene mandatarios vigentes"}
              </span>
            </div>
          </div>
        </>
      )}

      {dataShareHolder && !shareholderConsultation.data?.error && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px] mt-[60px]">
          <Link
            to={`/dashboard/consultas-accionistas/disponibilidad-de-saldo-de-acciones?accionista=${dataShareHolder?.rut}&full_name=${encodeURIComponent(dataShareHolder.full_name || "")}`}
          >
            <Button
              type="submit"
              rounded="xl"
              border
              classes="w-full h-[52px] border-[#1A56DB]"
            >
              <div className="flex gap-2 text-[#1A56DB]">
                <p className="font-bold">Disponibilidad de saldo de acciones</p>
              </div>
            </Button>
          </Link>
          <Link
            to={`/dashboard/consultas-accionistas/registro-de-firma-del-accionista?accionista=${dataShareHolder?.rut}&full_name=${encodeURIComponent(dataShareHolder.full_name || "")}`}
          >
            <Button
              type="submit"
              rounded="xl"
              border
              classes="w-full h-[52px] border-[#1A56DB]"
            >
              <div className="flex gap-2 text-[#1A56DB]">
                <p className="font-bold">Registro firma accionista</p>
              </div>
            </Button>
          </Link>
          <Link
            to={`/dashboard/consultas-accionistas/situacion-legal-de-las-acciones?accionista=${dataShareHolder?.rut}&full_name=${encodeURIComponent(dataShareHolder.full_name || "")}`}
          >
            <Button
              type="submit"
              rounded="xl"
              border
              classes="w-full h-[52px] border-[#1A56DB]"
            >
              <div className="flex gap-2 text-[#1A56DB]">
                <p className="font-bold">Situación legal de las acciones</p>
              </div>
            </Button>
          </Link>
          <Link
            to={`/dashboard/consultas-accionistas/ubicacion-de-titulos?accionista=${dataShareHolder?.rut}&full_name=${encodeURIComponent(dataShareHolder.full_name || "")}`}
          >
            <Button
              type="submit"
              rounded="xl"
              border
              classes="w-full h-[52px] border-[#1A56DB]"
            >
              <div className="flex gap-2 text-[#1A56DB]">
                <p className="font-bold">Ubicación de títulos</p>
              </div>
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default ConsultasAccionistaPage;
