import { Link, useLocation, useNavigate } from "@remix-run/react";
import { IconChevronLeft, IconSearch } from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetShareholderConsultation } from "~/api/ShareholderConsultation";
import { useGetConsultaApoderado } from "~/api/Users.api";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";
import { onChangeRutFormat } from "~/utils";

const QueriesOptions = [
  {
    cod: "/dashboard/consultas/cartola-de-movimientos-y-saldos",
    val: "Cartola de movimientos y saldos",
  },
  { cod: "/dashboard/consultas/consulta-de-saldos", val: "Consulta de saldos" },
  {
    cod: "/dashboard/consultas/consulta-de-dividendos",
    val: "Consulta de dividendos",
  },
  {
    cod: "/dashboard/consultas/situacion-legal-de-las-acciones",
    val: "Situación legal de las acciones",
  },
  {
    cod: "/dashboard/consultas/consulta-de-ubicacion-de-los-titulos",
    val: "Consulta de ubicación de los títulos",
  },
];

const CertificatesOptions = [
  {
    cod: "/dashboard/certificados/certificado-de-saldos",
    val: "Certificado de saldo",
  },
  {
    cod: "/dashboard/certificados/certificado-de-dividendos",
    val: "Certificado de dividendos",
  },
  {
    cod: "/dashboard/certificados/certificado-de-inversion-para-patente-municipal",
    val: "Certificado de inversión para patente municipal",
  },
  {
    cod: "/dashboard/certificados/certificado-tributario",
    val: "Certificado tributario",
  },
  {
    cod: "/dashboard/certificados/certificado-tributario-inversiones-nuevo-57-bis",
    val: "Certificado tributario inversiones nuevo 57 bis",
  },
];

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
  comuna: string;
  ciudad: string;
  address: string;
};

const ConsultasAccionistaPage = () => {
  const { register, handleSubmit, setValue, setError, formState } =
    useForm<IForm>();
  const [dataShareHolder, setDataShareHolder] =
    useState<ShareholderConsultationResp>();
  const [isConsultThird, setIsConsultThird] = useState(false);
  const shareholderConsultation = useGetShareholderConsultation();
  const getConsultaApoderado = useGetConsultaApoderado();

  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const rutAccionista = params.get("accionista");
  const rutApoderado = params.get("apoderado");
  const rutSelected = params.get("rutSelected");
  const onSubmit = (values: IForm) => {
    const rut = onChangeRutFormat(values.rut, 12).replace(/\./g, "");

    const searchParams = new URLSearchParams();
    searchParams.set("accionista", rut);
    searchParams.set("apoderado", rutApoderado!);
    if (rut === rutSelected) {
      setIsConsultThird(false);
      searchParams.set("rutSelected", rutSelected || "");
    }

    navigate(`?${searchParams.toString()}`, { replace: true });
  };

  const handleChangeSelect = (optionSelected: string) => {
    const rut = rutAccionista;
    if (rut) {
      navigate(
        `${optionSelected}?accionista=${rut}&full_name=${encodeURIComponent(dataShareHolder?.full_name || "")}&isFromGetAgent=true&apoderado=${rutApoderado}&isFromThirdView=true`,
      );
    }
  };

  const extraQueryStrings = `?accionista=${rutAccionista}&apoderado=${rutApoderado}&isFromGetAgent=true&full_name=${encodeURIComponent(dataShareHolder?.full_name || "")}`;

  useEffect(() => {
    if (shareholderConsultation.data && !shareholderConsultation.data?.error) {
      const rut =
        shareholderConsultation.data[0]?.nrutac?.replace(/\./g, "") +
        "-" +
        shareholderConsultation.data[0]?.cdigac;
      setDataShareHolder({
        rut,
        ...shareholderConsultation.data[0],
      });
    } else {
      setDataShareHolder(undefined);
    }
    setIsConsultThird(false);
  }, [shareholderConsultation.data]);

  useEffect(() => {
    if (rutAccionista) {
      setValue("rut", onChangeRutFormat(rutAccionista, 12));
      shareholderConsultation.execute({
        params: {
          accionista: rutAccionista,
        },
      });
    }
    if (rutApoderado) {
      getConsultaApoderado.execute({
        params: {
          rut: rutApoderado,
        },
      });
    }

    return () => {
      setDataShareHolder(undefined);
      shareholderConsultation.reset();
      getConsultaApoderado.reset();
    };
  }, [rutAccionista]);

  const onClickBack = () => {
    if (isConsultThird) {
      setIsConsultThird(false);
    } else {
      navigate("/dashboard/admin/consultas-apoderado");
    }
  };

  const isAccionistaTypeV = useMemo(() => {
    const findAccionista = getConsultaApoderado.data?.rutsAccionistas?.find(
      (accionista: any) => accionista.rut === rutAccionista,
    );
    return !!findAccionista?.tipoV;
  }, [getConsultaApoderado.data]);

  const isDiferentRut = rutSelected !== rutAccionista;

  useEffect(() => {
    if (isConsultThird) {
      setValue("rut", "");
    }
  }, [isConsultThird]);

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80] flex items-center">
        <button onClick={onClickBack}>
          <div
            className="w-[24px] h-[24px] bg-[#134A80] flex items-center justify-center mr-[8px] rounded-md cursor-pointer"
            title="Volver"
          >
            <IconChevronLeft className="text-white" />
          </div>
        </button>
        Consultas apoderado
      </h1>
      {shareholderConsultation.data &&
        !shareholderConsultation.data?.error &&
        !isConsultThird && (
          <InfoBox
            className="mt-[28px]"
            title="Consultas apoderado"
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
          title="Consultas apoderado"
          message={shareholderConsultation.data?.error}
          type="error"
        />
      )}
      {isAccionistaTypeV && !isConsultThird && (
        <div>
          <Button
            type="button"
            rounded="xl"
            onClick={() => setIsConsultThird(true)}
            disabled={!isAccionistaTypeV}
            border
            classes="w-full h-[52px] border-[#1A56DB] mt-[28px] cursor-pointer max-w-[300px]"
          >
            <div className="flex gap-2 text-[#1A56DB]">
              <p className="font-bold">Consultar a un tercero</p>
              <IconSearch size={24} />
            </div>
          </Button>
        </div>
      )}
      {(!isAccionistaTypeV || isConsultThird) && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 lg:grid-cols-[1fr_116px]  gap-[32px]  lg:gap-[24px] mt-[32px] items-end"
        >
          <SimpleInput
            classes="w-full"
            title="RUT Accionista"
            placeholder="00.000.000-0"
            floatHint
            hint="El RUT debe ser sin puntos y con guion"
            disabled={
              !isAccionistaTypeV && !shareholderConsultation.data?.error
            }
            hasError={formState.errors.rut}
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
            disabled={
              !isAccionistaTypeV && !shareholderConsultation.data?.error
            }
            border
            classes="w-full h-[52px] border-[#1A56DB]"
          >
            <div className="flex gap-2 text-[#1A56DB]">
              <p className="font-bold">Buscar</p>
              <IconSearch size={24} />
            </div>
          </Button>
        </form>
      )}
      {shareholderConsultation.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}

      {!isConsultThird &&
        !shareholderConsultation.data?.error &&
        !isDiferentRut && (
          <div className="flex flex-col gap-4 mt-16">
            <h1 className="text-center lg:text-left text-xl lg:text-2xl font-bold text-[#134A80]">
              Accionista
            </h1>
            <div className="grid lg:grid-cols-2 xl:grid-cols-3 grid-cols-1 gap-4 gap-y-[24px]">
              <div className="flex flex-col">
                <span className="text-sm font-medium">Nombre</span>
                <span className="text-lg text-[#9CA3AF]">
                  {shareholderConsultation?.data?.[0]?.full_name}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">RUT</span>
                <span className="text-lg text-[#9CA3AF]">
                  {" "}
                  {onChangeRutFormat(rutAccionista ?? "-", 12)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">Domicilio</span>
                <span className="text-lg text-[#9CA3AF]">
                  {shareholderConsultation?.data?.[0]?.address ?? "-"}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">Comuna</span>
                <span className="text-lg text-[#9CA3AF]">
                  {shareholderConsultation?.data?.[0]?.comuna ?? "-"}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">Ciudad</span>
                <span className="text-lg text-[#9CA3AF]">
                  {shareholderConsultation?.data?.[0]?.ciudad ?? "-"}
                </span>
              </div>
            </div>
            <h1 className="text-center lg:text-left text-xl lg:text-2xl font-bold text-[#134A80] mt-[34px]">
              Apoderado
            </h1>
            <div className="grid lg:grid-cols-2 xl:grid-cols-3 grid-cols-1 gap-4 gap-y-[24px]">
              <div className="flex flex-col">
                <span className="text-sm font-medium">Nombre completo</span>
                <span className="text-lg text-[#9CA3AF]">
                  {getConsultaApoderado?.data?.userData?.nombre}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">RUT</span>
                <span className="text-lg text-[#9CA3AF]">
                  {onChangeRutFormat(
                    getConsultaApoderado?.data?.rutApoderado ?? "-",
                    12,
                  )}
                </span>
              </div>
            </div>
          </div>
        )}

      {dataShareHolder &&
        !shareholderConsultation.data?.error &&
        isDiferentRut && (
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

      {dataShareHolder &&
        !shareholderConsultation.data?.error &&
        isDiferentRut && (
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

      {dataShareHolder &&
        !shareholderConsultation.data?.error &&
        !isConsultThird &&
        !isDiferentRut && (
          <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80] mt-[32px]">
            Datos y documentos del accionista
          </h1>
        )}
      {dataShareHolder &&
        !shareholderConsultation.data?.error &&
        !isConsultThird &&
        !isDiferentRut && (
          <div className="mt-[24px] grid grid-cols-1   md:grid-cols-2 gap-[16px]">
            <SimpleSelect
              onChange={(e) => handleChangeSelect(e.target.value)}
              defaultValue="Seleccione su tipo de consulta"
              options={QueriesOptions}
              title="Consulta"
            />
            <SimpleSelect
              onChange={(e) => handleChangeSelect(e.target.value)}
              defaultValue="Seleccione su tipo de certificado"
              options={CertificatesOptions}
              title="Certificados"
            />
          </div>
        )}

      {dataShareHolder &&
        !shareholderConsultation.data?.error &&
        !isConsultThird &&
        isDiferentRut && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px] mt-[60px]">
            <Link
              to={`/dashboard/consultas-accionistas/disponibilidad-de-saldo-de-acciones${extraQueryStrings}`}
            >
              <Button
                type="submit"
                rounded="xl"
                border
                classes="w-full h-[52px] border-[#1A56DB] cursor-pointer"
              >
                <div className="flex gap-2 text-[#1A56DB]">
                  <p className="font-bold">
                    Disponibilidad de saldo de acciones
                  </p>
                </div>
              </Button>
            </Link>
            <Link
              to={`/dashboard/consultas-accionistas/registro-de-firma-del-accionista${extraQueryStrings}`}
            >
              <Button
                type="submit"
                rounded="xl"
                border
                classes="w-full h-[52px] border-[#1A56DB] cursor-pointer"
              >
                <div className="flex gap-2 text-[#1A56DB]">
                  <p className="font-bold">Registro firma accionista</p>
                </div>
              </Button>
            </Link>
            <Link
              to={`/dashboard/consultas-accionistas/situacion-legal-de-las-acciones${extraQueryStrings}`}
            >
              <Button
                type="submit"
                rounded="xl"
                border
                classes="w-full h-[52px] border-[#1A56DB] cursor-pointer"
              >
                <div className="flex gap-2 text-[#1A56DB]">
                  <p className="font-bold">Situación legal de las acciones</p>
                </div>
              </Button>
            </Link>
            <Link
              to={`/dashboard/consultas-accionistas/ubicacion-de-titulos${extraQueryStrings}`}
            >
              <Button
                type="submit"
                rounded="xl"
                border
                classes="w-full h-[52px] border-[#1A56DB] cursor-pointer"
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
