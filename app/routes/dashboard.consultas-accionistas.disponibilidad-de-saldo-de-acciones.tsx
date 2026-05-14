import { Link, useLocation } from "@remix-run/react";
import { IconChevronLeft, IconSearch } from "@tabler/icons-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { FieldValues, useForm } from "react-hook-form";
import {
  useShareholderConsultation,
  useSLShareholderConsultation,
} from "~/api/ShareholderConsultation";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";
const tableColumns = [
  {
    head: "Empresa",
    key: "empresa",
    width: "50%",
  },
  {
    head: "Dispone saldo",
    key: "hasSaldo",
    width: "50%",
    render: (row) => {
      return row.hasSaldo ? (
        <div
          className={`bg-[#DEF7EC] text-[#03543F] w-min py-[2px] px-[14.5px] rounded-md font-semibold`}
        >
          Sí
        </div>
      ) : (
        <div
          className={`bg-[#FDE8E8] text-[#9B1C1C] w-min py-[2px] px-[14.5px] rounded-md font-semibold`}
        >
          No
        </div>
      );
    },
  },
];
const LocationOfTitlesPage = () => {
  const { register, handleSubmit, setValue, watch } = useForm();
  const empSerie = watch("serie");
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const accionista = params.get("accionista");
  const accionistaFullName = params.get("full_name");
  const isGetFromAgent = params.get("isFromGetAgent") === "true";
  const apoderado = params.get("apoderado");
  const apoderadoName = params.get("apoderadoName");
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
      hasSaldo: boolean;
    }[];
  }>({
    columns: tableColumns,
    rows: [],
  });
  const SLShareholderConsultation = useSLShareholderConsultation();
  const ShareholderConsultation = useShareholderConsultation();

  const onSubmit = (data: FieldValues) => {
    ShareholderConsultation.execute({
      params: {
        accionista,
        empresa: data.empresa,
        saldo: data.saldo,
        serie: data.serie,
      },
    });
  };

  useEffect(() => {
    if (accionista) {
      SLShareholderConsultation.execute({
        params: {
          accionista,
        },
      });
    }
  }, [accionista]);

  useEffect(() => {
    if (ShareholderConsultation.data) {
      setDataTable({
        ...dataTable,
        rows: [
          {
            empresa:
              empSerie &&
              ShareholderConsultation.data.empresa.includes(`Serie ${empSerie}`)
                ? ShareholderConsultation.data.empresa
                : `${ShareholderConsultation.data.empresa} ${
                    empSerie ? `Serie ${empSerie}` : ""
                  }`,
            hasSaldo: !!ShareholderConsultation.data.hasSaldo,
          },
        ],
      });
    }
  }, [ShareholderConsultation.data]);

  useEffect(() => {
    return () => {
      setDataTable({
        columns: tableColumns,
        rows: [],
      });
      ShareholderConsultation.reset();
      SLShareholderConsultation.reset();
    };
  }, []);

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

  const companyOptions = useMemo(() => {
    return (
      SLShareholderConsultation.data
        ?.sort((a: any, b: any) => a.val.localeCompare(b.val))
        ?.map((item: any) => ({
          cod: item.cod,
          val:
            item.serie && item.val.includes(`Serie ${item.serie}`)
              ? item.val
              : `${item.val} ${item.serie ? `Serie ${item.serie}` : ""}`,
          serie: item.serie,
        })) ?? []
    );
  }, [SLShareholderConsultation.data]);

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
        Disponibilidad de saldo de acciones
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
        className="grid grid-cols-1 lg:grid-cols-[2fr_1fr_116px]  gap-[32px]  lg:gap-[24px] mt-[32px] items-end"
      >
        <SimpleSelect
          classes="w-full"
          title="Empresa"
          defaultValue="Seleccionar empresa"
          options={companyOptions}
          onSelect={(value, obj: any) => {
            setValue("serie", obj?.serie || "");
          }}
          {...register("empresa", {
            required: {
              value: true,
              message: "Campo requerido",
            },
          })}
        />
        <SimpleInput
          classes="w-full"
          title="Saldo de acciones que consulta"
          placeholder="0"
          type="text"
          {...register("saldo", {
            required: {
              value: true,
              message: "Campo requerido",
            },
            onChange: (e) => {
              const withoutSimbols = e.target.value
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "");

              const onlyNumber = withoutSimbols.replace(/[^0-9]/g, "");
              e.target.value =
                onlyNumber?.length < 10 ? onlyNumber : onlyNumber.slice(0, 10);
            },
            min: {
              value: 0,
              message: "El saldo debe ser un número positivo",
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
      {!ShareholderConsultation?.loading && ShareholderConsultation.data && (
        <div className="mt-8">
          <div>
            <BasicTable minW="1020px" data={dataTable} />
          </div>
        </div>
      )}
      {ShareholderConsultation?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
    </div>
  );
};

export default LocationOfTitlesPage;
