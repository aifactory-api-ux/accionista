import { IconSearch } from "@tabler/icons-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { FieldValues, useForm } from "react-hook-form";
import { useGetLegalSituations, useGetSelectDataLegalSituations } from "~/api";
import { AuthContext } from "~/contexts/ContextAuth";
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
  } = useForm();

  const empresa = watch("emp");
  const { currentUser } = useContext(AuthContext);
  const [dataTable, setDataTable] = useState<DataTable>({
    columns: [],
    rows: [],
  });

  const getSelectDataLegalSituations = useGetSelectDataLegalSituations();
  const getLegalSituations = useGetLegalSituations();

  const onSubmit = (data: FieldValues) => {
    const payload = {
      acc: currentUser?.user?.rut_accionista,
      ...data,
    };

    getLegalSituations.execute({ data: payload });
  };

  const companyName = useMemo(() => {
    return getSelectDataLegalSituations?.data?.find(
      (item: any) => item.cod === empresa,
    )?.val;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresa]);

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

  useEffect(() => {
    currentUser?.user?.rut_accionista &&
      getSelectDataLegalSituations.execute({
        params: {
          accionista: currentUser?.user?.rut_accionista,
        },
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="px-[20px] md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Situación legal de las acciones
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 md:grid-cols-[1fr_116px] gap-[24px] mt-[32px] items-end"
      >
        <SimpleSelect
          classes="w-full"
          title="Empresa"
          defaultValue="Seleccionar empresa"
          options={getSelectDataLegalSituations?.data || []}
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
      {!getLegalSituations.data?.length && getLegalSituations.success && (
        <InfoBox
          type="success"
          className="mt-8"
          title={`Sus acciones de ${
            empresa === "todas" ? "todas las empresas" : companyName
          }`}
          message="Se encuentran libre de gravámenes u otras prohibiciones"
        />
      )}
      {!!getLegalSituations.data?.length && (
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
