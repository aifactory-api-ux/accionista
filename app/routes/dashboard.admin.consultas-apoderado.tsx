import { useNavigate } from "@remix-run/react";
import { IconSearch } from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetConsultaApoderado } from "~/api/Users.api";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";
import { onChangeRutFormat } from "~/utils";

type IForm = {
  rut: string;
  rut2: string;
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
  const { register, handleSubmit, formState, setError, watch, reset } =
    useForm<IForm>({
      mode: "onChange",
    });

  const rut2 = watch("rut2");
  const rut = watch("rut");

  const getConsultaApoderado = useGetConsultaApoderado();
  const navigate = useNavigate();

  const userCosultedConditions = (data: any) => {
    const dataGetApoderado = data;

    const isApoderadoAccionista = dataGetApoderado?.isAccionista;
    const hasSomeAccionistaTypeV = dataGetApoderado?.rutsAccionistas?.some(
      (accionista: any) => accionista.tipoV,
    );
    const hasAccionistas = dataGetApoderado?.rutsAccionistas?.length > 0;
    const isApoderadoTypeV = dataGetApoderado?.ctipac === "V";

    return {
      isApoderadoAccionista,
      hasSomeAccionistaTypeV,
      isApoderadoTypeV,
      hasAccionistas,
    };
  };

  const onSubmit = (values: IForm) => {
    const rut = onChangeRutFormat(values.rut, 12).replace(/\./g, "");
    const rutSplit = rut.split("-");
    if (accionistas.length > 0 && !rut2) {
      setError("rut2", {
        type: "manual",
        message: "Campo requerido",
      });
      return;
    }
    if (!rutSplit[0] || !rutSplit[1]) {
      setError("rut", {
        type: "manual",
        message: "RUT no valido",
      });
      return;
    }

    if (rut === rut2) {
      navigate(
        `/dashboard/admin/consultas-apoderado-himself?accionista=${rut}&apoderado=${rut}`,
      );
      return;
    }

    if (rut2) {
      navigate(
        `/dashboard/admin/consultas-apoderado-third?accionista=${rut2}&apoderado=${rut}&rutSelected=${rut2}`,
      );
      return;
    }

    !rut2 &&
      getConsultaApoderado.execute({
        params: {
          rut: rut,
        },
        onSuccess: (res) => {
          const {
            isApoderadoAccionista,
            hasSomeAccionistaTypeV,
            isApoderadoTypeV,
            hasAccionistas,
          } = userCosultedConditions(res.data);

          if (
            isApoderadoAccionista &&
            !isApoderadoTypeV &&
            !hasSomeAccionistaTypeV &&
            !hasAccionistas
          ) {
            navigate(
              `/dashboard/admin/consultas-apoderado-himself?accionista=${res.data.rutApoderado}&apoderado=${res.data.rutApoderado}`,
            );
          }
        },
      });
  };

  useEffect(() => {
    return () => {
      getConsultaApoderado.reset();
      reset({
        rut: "",
        rut2: "",
      });
    };
  }, []);

  const accionistas = useMemo(() => {
    const array = [];

    const { isApoderadoAccionista, hasAccionistas } = userCosultedConditions(
      getConsultaApoderado.data,
    );
    if (isApoderadoAccionista && hasAccionistas) {
      array.push({
        cod: getConsultaApoderado.data.rutApoderado,
        val: getConsultaApoderado.data.userData.nombre,
      });
    }

    getConsultaApoderado?.data?.rutsAccionistas?.forEach((accionista: any) => {
      array.push({
        cod: accionista.rut,
        val: accionista.nombre,
      });
    });

    return array;
  }, [getConsultaApoderado.data]);

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        Consultas apoderado
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className={
          "grid grid-cols-1  gap-[32px]  lg:gap-[24px] mt-[32px] items-end " +
          (accionistas?.length
            ? "lg:grid-cols-[1fr_1fr_116px_116px]"
            : "lg:grid-cols-[1fr_1fr_116px]")
        }
      >
        <SimpleInput
          classes={`w-full ${!accionistas?.length ? "col-span-2" : ""} `}
          title="RUT Apoderado"
          placeholder="00.000.000-0"
          floatHint
          hasError={formState.errors.rut}
          hint="El RUT debe ser sin puntos y con guion"
          {...register("rut", {
            onChange: (e) => {
              e.target.value = onChangeRutFormat(e.target.value, 12);
              return e;
            },
            required: {
              value: true,
              message: "Campo requerido",
            },
          })}
        />
        {accionistas?.length > 0 && (
          <SimpleSelect
            classes="w-full"
            disabled={accionistas?.length === 0}
            title="Accionistas/Sociedades"
            defaultValue="Seleccione un accionista/sociedad"
            floatError
            options={accionistas}
            hasError={formState.errors.rut2}
            {...register("rut2")}
          />
        )}

        {accionistas?.length > 0 && (
          <Button
            type="button"
            onClick={() => {
              reset();
              getConsultaApoderado.reset();
            }}
            rounded="xl"
            border
            classes="w-full h-[52px] border-[#1A56DB] cursor-pointer bg-[#1A56DB]"
          >
            <div className="flex gap-2 text-white">
              <p className="font-bold">{"Cancelar"}</p>
            </div>
          </Button>
        )}
        <Button
          type="submit"
          rounded="xl"
          border
          classes="w-full h-[52px] border-[#1A56DB] cursor-pointer"
        >
          <div className="flex gap-2 text-[#1A56DB]">
            <p className="font-bold">{rut2 ? "Consultar" : "Buscar"}</p>
            {!rut2 && <IconSearch size={24} />}
          </div>
        </Button>
      </form>
      {!accionistas.length &&
        getConsultaApoderado.isConsulted &&
        !getConsultaApoderado.loading && (
          <InfoBox
            className="mt-[40px]"
            title="Consultas Apoderado"
            message={
              getConsultaApoderado.errorData?.response?.data?.message ||
              "El apoderado no posee clave"
            }
            type="error"
          />
        )}
      {getConsultaApoderado.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
    </div>
  );
};

export default ConsultasAccionistaPage;
