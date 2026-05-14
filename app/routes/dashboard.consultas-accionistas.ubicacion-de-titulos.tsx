import { useLocation } from "@remix-run/react";
import { IconChevronLeft, IconSearch } from "@tabler/icons-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { FieldValues, useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import {
  useShareholderGetTitleLocation,
  useSLShareholderGetTitleLocation,
} from "~/api/ShareholderConsultation";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import Button from "~/UI/atoms/Button/Button";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";

const tableColumns = [
  {
    head: "Empresa",
    width: "33.33%",
    key: "",
    render: (row: any) => {
      return (
        <span>{row.serie ? row.empresa + " - " + row.serie : row.empresa}</span>
      );
    },
  },
  {
    head: "TITULOS CUSTODIA",
    key: "cant_titulos_custodia",
    render: (row: any) => {
      const hasValue = row.cant_titulos_custodia > 0;
      if (!hasValue) return <span>-</span>;

      return (
        <div className="bg-[#DEF7EC] text-[#046C4E] w-max py-[2px] px-[14.5px] rounded-md">
          Posee titulos en custodia
        </div>
      );
    },
    width: "33.33%",
  },
  {
    head: "TITULOS RETIRADOS",
    key: "cant_titulos_retirados",
    render: (row: any) => {
      const hasValue = row.cant_titulos_retirados > 0;
      if (!hasValue) return <span>-</span>;
      return (
        <div className="bg-[#FDE8E8] text-[#9B1C1C] w-max  py-[2px] px-[14.5px] rounded-md">
          Posee titulos retirados
        </div>
      );
    },
    width: "33.33%",
  },
];

export default function App() {
  const {
    handleSubmit,
    register,
    formState: { errors },
    setValue,
  } = useForm();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const accionista = params.get("accionista");
  const accionistaFullName = params.get("full_name");
  const isGetFromAgent = params.get("isFromGetAgent") === "true";
  const apoderadoName = params.get("apoderadoName");
  const apoderado = params.get("apoderado");
  const { currentUser } = useContext(AuthContext);
  const [dataTable, setDataTable] = useState<{
    columns: {
      head: string;
      key: string;
      width?: string;
      render?: (row: any) => JSX.Element | string | number | null | undefined;
    }[];
    rows: {
      empresa: string;
      cant_titulos_custodia: number;
      cant_titulos_retirados: number;
      serie: string;
    }[];
  }>({
    columns: tableColumns,
    rows: [],
  });

  const GetSLCheckLocationTitles = useSLShareholderGetTitleLocation();
  const ShareholderGetTitleLocation = useShareholderGetTitleLocation();

  const onSubmit = (data: FieldValues) => {
    const payload = {
      accionista: accionista,
      empresa: data.emp,
      serie: data.serie,
    };

    ShareholderGetTitleLocation.execute({
      params: payload,
      onSuccess: (data) => {
        setDataTable({
          columns: tableColumns,
          rows: data?.data?.data?.map((item: any) => {
            return {
              empresa: item?.empresa,
              cant_titulos_custodia: item?.cant_titulos_custodia,
              cant_titulos_retirados: item?.cant_titulos_retirados,
              serie: item?.serie,
            };
          }),
        });
      },
    });
  };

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
    accionista &&
      GetSLCheckLocationTitles.execute({
        params: {
          accionista: accionista,
        },
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accionista]);

  useEffect(() => {
    return () => {
      GetSLCheckLocationTitles.reset();
      ShareholderGetTitleLocation.reset();
      setDataTable({
        columns: tableColumns,
        rows: [],
      });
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
        Consulta de ubicación de los títulos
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
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 md:grid-cols-[1fr_116px] gap-[24px] mt-[32px] items-end"
      >
        <SimpleSelect
          classes="w-full"
          title="Empresa"
          defaultValue="Seleccionar empresa"
          options={GetSLCheckLocationTitles?.data ?? []}
          disabled={GetSLCheckLocationTitles?.loading}
          isLoading={GetSLCheckLocationTitles?.loading}
          hasError={errors.emp}
          onSelect={(__, obj) => {
            setValue("serie", (obj as any).serie || "");
          }}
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
      {!!dataTable.rows?.length && !ShareholderGetTitleLocation.loading && (
        <div className="mt-[32px]">
          <BasicTable minW={"800px"} data={dataTable} tagCol={0} />
        </div>
      )}

      {ShareholderGetTitleLocation?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}

      {!dataTable.rows?.length && ShareholderGetTitleLocation.success && (
        <InfoBox
          className="mt-8"
          title="Consulta de ubicación de los títulos"
          message="No posee ubicación de los títulos"
        />
      )}
    </div>
  );
}
