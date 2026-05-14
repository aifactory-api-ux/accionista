import { Link } from "@remix-run/react";
import { IconChevronLeft, IconSearch } from "@tabler/icons-react";
import { useContext, useEffect, useState } from "react";
import { FieldValues, useForm } from "react-hook-form";
import {
  useGetCheckLocationTitle,
  useGetSLCheckLocationTitles,
} from "~/api/CheckLocationTitles";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import Button from "~/UI/atoms/Button/Button";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";

const tableColumns = [
  {
    head: "Empresa",
    key: "empresa",
    width: "30%",
  },
  {
    head: "SERIE",
    key: "serie",
    width: "10%",
  },
  {
    head: "TITULOS CUSTODIA",
    key: "cantTitulosCustodia",
    width: "30%",
  },
  {
    head: "TITULOS RETIRADOS",
    key: "cantTitulosRetirados",
    width: "30%",
  },
];

export default function App() {
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm();
  const [dataTable, setDataTable] = useState<{
    columns: {
      head: string;
      key: string;
      width?: string;
      render?: (row: any) => JSX.Element | string | number | null | undefined;
    }[];
    rows: {
      empresa: string;
      serie: string;
      cantTitulosCustodia: number;
      cantTitulosRetirados: number;
    }[];
  }>({
    columns: tableColumns,
    rows: [],
  });
  const { currentUser } = useContext(AuthContext);

  const GetSLCheckLocationTitles = useGetSLCheckLocationTitles();
  const GetCheckLocationTitle = useGetCheckLocationTitle();

  const onSubmit = (data: FieldValues) => {
    let emp = data.emp;
    let serie = null;
    if (typeof emp === "string" && emp.includes("|")) {
      [emp, serie] = emp.split("|");
    }

    const payload = {
      acc: currentUser?.user?.rut_accionista,
      ...data,
      emp,
      ...(serie ? { serie } : {}),
    };

    GetCheckLocationTitle.execute({
      data: payload,
      onSuccess: (data) => {
        setDataTable({
          columns: tableColumns,
          rows: data?.data?.data?.map((item: any) => {
            return {
              empresa: item?.empresa,
              serie: item?.serie,
              cantTitulosCustodia: item?.cantTitulosCustodia,
              cantTitulosRetirados: item?.cantTitulosRetirados,
            };
          }),
        });
      },
    });
  };

  useEffect(() => {
    currentUser?.user?.rut_accionista &&
      GetSLCheckLocationTitles.execute({
        params: {
          accionista: currentUser?.user?.rut_accionista,
        },
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="px-[20px] md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Consulta de ubicación de los títulos
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 md:grid-cols-[1fr_116px] gap-[24px] mt-[32px] items-end"
      >
        <SimpleSelect
          classes="w-full"
          title="Empresa"
          defaultValue="Seleccionar empresa"
          options={
            GetSLCheckLocationTitles?.data?.map((item: any) => ({
              ...item,
              cod: item.serie ? `${item.cod}|${item.serie}` : item.cod,
            })) ?? []
          }
          disabled={GetSLCheckLocationTitles?.loading}
          isLoading={GetSLCheckLocationTitles?.loading}
          hasError={errors.emp}
          floatError
          {...register("emp", { required: "Este campo es requerido" })}
        />
        <Button
          type="submit"
          skeleton={GetSLCheckLocationTitles?.loading}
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
      {!!dataTable.rows?.length && !GetCheckLocationTitle.loading && (
        <div className="mt-[32px]">
          <BasicTable minW={"800px"} data={dataTable} tagCol={0} />
        </div>
      )}

      {GetCheckLocationTitle?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}

      {!dataTable.rows?.length && GetCheckLocationTitle.success && (
        <InfoBox
          className="mt-8"
          title="Consulta de ubicación de los títulos"
          message="No posee saldo de acciones a la fecha"
        />
      )}
    </div>
  );
}
