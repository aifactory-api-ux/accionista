import { Link, useSearchParams } from "@remix-run/react";
import { IconChevronLeft, IconSearch } from "@tabler/icons-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { FieldValues, useForm } from "react-hook-form";
import { useGetLegalSituations, useGetSelectDataLegalSituations } from "~/api";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import Button from "~/UI/atoms/Button/Button";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";

type DataTable = {
  columns: {
    head: string;
    key: string;
    width?: string;
    render?: (row: any) => JSX.Element | string | number | null | undefined;
  }[];
  rows: {
    empresa: string;
    totacc: number;
    gravamen: string;
    totaccgrav: number;
  }[];
};

const gravamenColorDic = [
  {
    val: "NO",
    cod: "NO",
    bgColor: "#2ECDA7",
    textColor: "#FFFFFF",
  },
  {
    val: "SI",
    cod: "SI",
    bgColor: "#E35169",
    textColor: "#FFFFFF",
  },
];

export default function App() {
  const {
    handleSubmit,
    register,
    formState: { errors },
    watch,
    setValue,
  } = useForm();
  const [prevFilters, setPrevFilters] = useState<{
    emp: string;
  }>();

  const params = useSearchParams();
  const accionista = params[0].get("accionista") ?? null;
  const accionistaFullName = params[0].get("full_name") ?? null;
  const isGetFromAgent = params[0].get("isFromGetAgent") === "true";
  const apoderado = params[0].get("apoderado") ?? null;
  const isFromThirdView = params[0].get("isFromThirdView") === "true";
  const empresa = watch("emp");
  const { currentUser } = useContext(AuthContext);
  const [dataTable, setDataTable] = useState<DataTable>({
    columns: [],
    rows: [],
  });

  const getSelectDataLegalSituations = useGetSelectDataLegalSituations();
  const getLegalSituations = useGetLegalSituations();

  const onSubmit = (data: FieldValues) => {
    getLegalSituations.reset();
    setPrevFilters(data);
    const payload = {
      acc: accionista ?? currentUser?.user?.rut,
      ...data,
    };

    getLegalSituations.execute({ data: payload });
  };

  const companyName = useMemo(() => {
    return getSelectDataLegalSituations?.data?.find(
      (item: any) => item.cod === prevFilters?.emp,
    )?.val;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prevFilters?.emp]);

  useEffect(() => {
    if (getLegalSituations.data) {
      setDataTable({
        columns: [
          {
            head: "Empresa",
            key: "empresa",
            width: "20%",
          },
          {
            head: "Serie",
            key: "serie",
            width: "10%",
          },
          {
            head: "Total de acciones",
            key: "totacc",
            width: "20%",
          },
          {
            head: "GRAVÁMEN",
            key: "gravamen",
            width: "10%",
            render: (row) => {
              const gravamen = gravamenColorDic.find(
                (item) => item.cod === row.gravamen,
              );
              return (
                <div
                  style={{
                    backgroundColor: gravamen?.bgColor,
                    color: gravamen?.textColor,
                  }}
                  className="w-min py-[2px] px-[14.5px] rounded-md "
                >
                  {row.gravamen}
                </div>
              );
            },
          },
          {
            head: "total  de acciones con gravámenes",
            key: "totaccgrav",
            width: "40%",
          },
        ],
        rows: [...getLegalSituations.data],
      });
    }
  }, [getLegalSituations.data]);

  const companyOptions = useMemo(() => {
    return (
      getSelectDataLegalSituations.data
        ?.sort((a, b) => a.val.localeCompare(b.val))
        ?.map((item) => ({
          cod: item.cod,
          val: `${item.val} ${item.serie ? `Serie ${item.serie}` : ""}`,
          serie: item.serie,
        })) ?? []
    );
  }, [getSelectDataLegalSituations.data]);

  useEffect(() => {
    currentUser?.user?.rut &&
      getSelectDataLegalSituations.execute({
        params: {
          accionista: accionista ?? currentUser?.user?.rut,
        },
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const EncumbranceFreeAccount = useMemo(() => {
    return (
      getLegalSituations.data?.length &&
      getLegalSituations.success &&
      getLegalSituations.data?.length === 1 &&
      getLegalSituations?.data?.[0]?.totaccgrav === "0"
    );
  }, [getLegalSituations?.data]);

  const allEncumbranceFreeAccount = useMemo(() => {
    return (
      getLegalSituations.data?.length &&
      getLegalSituations.success &&
      getLegalSituations.data?.every((item) => item.totaccgrav === "0")
    );
  }, [getLegalSituations?.data]);

  useEffect(() => {
    return () => {
      getSelectDataLegalSituations.reset();
      getLegalSituations.reset();
    };
  }, []);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="flex items-center px-[20px] md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        {accionistaFullName && (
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
        Situación legal de las acciones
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
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 md:grid-cols-[1fr_116px] gap-[24px] mt-[32px] items-end"
      >
        <SimpleSelect
          classes="w-full"
          title="Empresa"
          defaultValue="Seleccionar empresa"
          options={companyOptions}
          onSelect={(__, obj: any) => {
            setValue("serie", obj.serie);
          }}
          disabled={getSelectDataLegalSituations?.loading}
          isLoading={getSelectDataLegalSituations?.loading}
          hasError={errors.emp}
          floatError
          {...register("emp", { required: "Este campo es requerido" })}
        />
        <Button
          type="submit"
          skeleton={getSelectDataLegalSituations?.loading}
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
      {(EncumbranceFreeAccount || allEncumbranceFreeAccount) && (
        <InfoBox
          type="success"
          className="mt-8"
          title={`Sus acciones de ${
            prevFilters?.emp === "todas" ? "todas las empresas" : companyName
          }`}
          message="Se encuentran libre de gravámenes u otras prohibiciones"
        />
      )}
      {!!getLegalSituations.data?.length &&
        (!allEncumbranceFreeAccount || !EncumbranceFreeAccount) && (
          <div className="mt-8">
            <div>
              <BasicTable minW="1020px" data={dataTable} tagCol={0} />
            </div>
          </div>
        )}
      {getLegalSituations?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
    </div>
  );
}
