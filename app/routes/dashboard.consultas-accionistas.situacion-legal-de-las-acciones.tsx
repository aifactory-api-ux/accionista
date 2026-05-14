import { Link, useLocation } from "@remix-run/react";
import { IconChevronLeft, IconSearch } from "@tabler/icons-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { FieldValues, useForm } from "react-hook-form";
import { useGetSelectDataLegalSituations } from "~/api";
import { useGetShareholderSituationLegal } from "~/api/ShareholderConsultation";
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
    centered?: boolean;
  }[];
  rows: {
    empresa: string;
    totacc: number;
    gravamen: string;
    totaccgrav: number;
  }[];
};

const statusColorDic = [
  {
    val: "Libre",
    cod: "Libre",
    bgColor: "#2ECDA7",
    textColor: "#FFFFFF",
  },
  {
    val: "Total",
    cod: "Total",
    bgColor: "#1E429F",
    textColor: "#FFFFFF",
  },
  {
    val: "Parcial",
    cod: "Parcial",
    bgColor: "#FDF6B2",
    textColor: "#723B13",
  },
];

const gravamenColorDic = [
  {
    val: "SI",
    cod: "SI",
    bgColor: "#2ECDA7",
    textColor: "#FFFFFF",
  },
  {
    val: "NO",
    cod: "NO",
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
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const accionista = params.get("accionista");
  const accionistaFullName = params.get("full_name");
  const isGetFromAgent = params.get("isFromGetAgent") === "true";
  const apoderado = params.get("apoderado");
  const apoderadoName = params.get("apoderadoName");
  const shareholderSituationLegal = useGetShareholderSituationLegal();
  const { currentUser } = useContext(AuthContext);
  const empresa = watch("emp");
  const [dataTable, setDataTable] = useState<DataTable>({
    columns: [],
    rows: [],
  });

  const getSelectDataLegalSituations = useGetSelectDataLegalSituations();

  const onSubmit = (data: FieldValues) => {
    const payload = {
      accionista: accionista,
      empresa: data.emp,
      serie: data.serie,
    };

    shareholderSituationLegal.execute({ params: payload });
  };

  const companyName = useMemo(() => {
    return getSelectDataLegalSituations?.data?.find(
      (item: any) => item.cod === empresa,
    )?.val;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresa]);

  useEffect(() => {
    if (empresa) {
      shareholderSituationLegal.reset();
    }
  }, [empresa]);

  useEffect(() => {
    if (shareholderSituationLegal.data) {
      setDataTable({
        columns: [
          {
            head: "Empresa",
            key: "empresa",
            width: "30%",
          },
          {
            head: "Serie",
            key: "serie",
            width: "20%",
            centered: true,
          },
          {
            head: "GRAVÁMEN",
            key: "have_legal",
            width: "25%",
            render: (row) => {
              const gravamen = gravamenColorDic.find(
                (item) => item.cod === row.have_legal,
              );
              return (
                <div
                  style={{
                    backgroundColor: gravamen?.bgColor,
                    color: gravamen?.textColor,
                  }}
                  className="w-min py-[2px] px-[14.5px] rounded-md "
                >
                  {row.have_legal}
                </div>
              );
            },
          },
          {
            head: "Estado",
            key: "status",
            width: "25%",
            render: (row) => {
              const status = statusColorDic.find(
                (item) => item.cod === row.status,
              );
              return (
                <div
                  style={{
                    backgroundColor: status?.bgColor,
                    color: status?.textColor,
                  }}
                  className={`w-min py-[2px] px-[14.5px] rounded-md `}
                >
                  {row.status}
                </div>
              );
            },
          },
        ],
        rows: [...shareholderSituationLegal.data],
      });
    }
  }, [shareholderSituationLegal.data]);

  useEffect(() => {
    accionista &&
      getSelectDataLegalSituations.execute({
        params: {
          accionista: accionista,
        },
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accionista]);

  useEffect(() => {
    return () => {
      setDataTable({
        columns: [],
        rows: [],
      });
      getSelectDataLegalSituations.reset();
      shareholderSituationLegal.reset();
    };
  }, []);

  const EncumbranceFreeAccount = useMemo(() => {
    return (
      shareholderSituationLegal.data?.length &&
      shareholderSituationLegal.success &&
      shareholderSituationLegal.data?.length === 1 &&
      shareholderSituationLegal?.data?.[0]?.totaccgrav === "0"
    );
  }, [shareholderSituationLegal?.data]);

  const allEncumbranceFreeAccount = useMemo(() => {
    return (
      shareholderSituationLegal.data?.length &&
      shareholderSituationLegal.success &&
      shareholderSituationLegal.data?.every((item) => item.totaccgrav === "0")
    );
  }, [shareholderSituationLegal?.data]);

  const isFreeGravement = useMemo(() => {
    return (
      shareholderSituationLegal.data?.length &&
      shareholderSituationLegal.success &&
      shareholderSituationLegal.data?.length === 1 &&
      shareholderSituationLegal?.data?.[0]?.have_legal === "NO"
    );
  }, [shareholderSituationLegal?.data]);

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
  }, [isGetFromAgent, accionista, apoderadoName]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="flex items-center px-[20px] md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        <Link to={goBackUrl}>
          <div
            className="w-[24px] h-[24px] bg-[#134A80] flex items-center justify-center mr-[8px] rounded-md cursor-pointer"
            title="Volver"
          >
            <IconChevronLeft className="text-white" />
          </div>
        </Link>
        Situación legal de las acciones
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
          options={companyOptions}
          disabled={getSelectDataLegalSituations?.loading}
          isLoading={getSelectDataLegalSituations?.loading}
          onSelect={(value, obj: any) => {
            setValue("serie", obj?.serie || "");
          }}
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
      {isFreeGravement &&
        shareholderSituationLegal.success &&
        !getSelectDataLegalSituations.loading && (
          <InfoBox
            type="success"
            className="mt-8"
            title={`Sus acciones de ${
              empresa === "todas" ? "todas las empresas" : companyName
            }`}
            message="Se encuentran libre de gravámenes u otras prohibiciones"
          />
        )}

      {!isFreeGravement &&
        shareholderSituationLegal.success &&
        (!allEncumbranceFreeAccount || !EncumbranceFreeAccount) && (
          <div className="mt-8">
            <div>
              <BasicTable minW="1020px" data={dataTable} tagCol={0} />
            </div>
          </div>
        )}
      {shareholderSituationLegal?.loading &&
        !getSelectDataLegalSituations.loading && (
          <div className="mt-8 flex justify-center">
            <div className="loader"></div>
          </div>
        )}
    </div>
  );
}
