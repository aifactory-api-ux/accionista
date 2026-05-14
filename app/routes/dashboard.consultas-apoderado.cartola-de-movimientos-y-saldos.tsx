import { IconDownload, IconSearch } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useContext, useEffect, useMemo } from "react";
import { FieldValues, useForm } from "react-hook-form";
import {
  useDownloadMovementStatement,
  useGetMovementStatementDetail,
  useGetMovementSummary,
  useGetSLMovementStatement,
} from "~/api/MovementStatement";

import { AuthContext } from "~/contexts/ContextAuth";
import Button from "~/UI/atoms/Button/Button";
import SimpleDatePicker from "~/UI/atoms/DatePicker/DatePicket";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";

export default function App() {
  const { currentUser } = useContext(AuthContext);
  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    setValue,
    getValues,
  } = useForm();

  const hasDate = watch("has");
  const fromDate = watch("des");

  let maxDate = dayjs(fromDate).add(3, "month").toDate();
  if (dayjs(maxDate).isAfter(dayjs())) {
    maxDate = new Date();
  }

  const getSLMovementStatement = useGetSLMovementStatement();
  const getMovementStatementDetail = useGetMovementStatementDetail();
  const getMovementSummary = useGetMovementSummary();
  const downloadMovementStatement = useDownloadMovementStatement();

  const companyOptions = useMemo(() => {
    const rawData = getSLMovementStatement.data;
    if (!rawData) return [];

    const dataArray = Array.isArray(rawData) ? rawData : (rawData.data || []);

    return dataArray.map((item: any) => ({
      ...item,
      cod: `${item.cod}#${item.serie ?? ""}`,
      val: item.serie ? `${item.val} - Serie ${item.serie}` : item.val,
    }));
  }, [getSLMovementStatement.data]);

const onSubmit = (data: FieldValues) => {
    const [empCode, serieCode] = (data.emp || "").split("#");

    const payload = {
      rut: currentUser.user.rut_accionista,
      emp: empCode,
      serie: serieCode || "",
      des: dayjs(data.des).format("YYYY-MM-DD"),
      has: dayjs(data.has).format("YYYY-MM-DD"),
    };

    getMovementStatementDetail.execute({
      data: payload,
    });

    getMovementSummary.execute({
      data: payload,
    });
  };

  const onClickDownload = () => {
    const selectedValue = getValues("emp");
    const [empCode, serieCode] = (selectedValue || "").split("#");

    const currentEmp = companyOptions.find(
      (item: Record<string, string>) => `${item.cod}` === selectedValue
    );

    const fileName = `Cartola de movimientos y saldos ${currentEmp?.val} ${dayjs(
      getValues("des")
    ).format("DD-MM-YYYY")} - ${dayjs(getValues("has")).format(
      "DD-MM-YYYY"
    )}.pdf`;

    downloadMovementStatement.execute({
      params: {
        rutAccionista: currentUser.user.rut_accionista,
        emp: empCode,
        serie: serieCode || "",
        des: dayjs(getValues("des")).format("YYYY-MM-DD"),
        has: dayjs(getValues("has")).format("YYYY-MM-DD"),
      },
      fileName,
    });
  };

  const summaryTable = useMemo(() => {
    return {
      columns: [
        {
          head: "Instrumento",
          key: "empresa",
          width: "15%",
        },
        {
          head: "Saldo inicial",
          key: "saldo_inicial",
          width: "14.16%",
          render: (row) => {
            return <div>{row.saldo_inicial}</div>;
          },
        },
        {
          head: "Compras periodo",
          key: "compras_periodo",
          width: "14.16%",
          render: (row) => {
            return <div>{row.compras_periodo}</div>;
          },
        },
        {
          head: "ventas periodo",
          key: "ventas_periodo",
          width: "14.16%",
          render: (row) => {
            return <div>{row.ventas_periodo}</div>;
          },
        },
        {
          head: "Saldo final",
          key: "saldo_final",
          width: "14.16%",
          render: (row) => {
            return <div>{row.saldo_final}</div>;
          },
        },
        {
          head: "D.C.V *",
          key: "saldo_dcv_final",
          width: "14.16%",
        },
        {
          head: "saldo final + D.C.V. *",
          key: "saldo_total_final",
          render: (row) => {
            return <div>{row.saldo_total_final}</div>;
          },
          width: "14.16%",
        },
      ],
      rows: getMovementSummary.data ?? [],
    };
  }, [getMovementSummary.data]);

  const TransactionsTable = useMemo(() => {
    const isVenta = [2, 32, 42, 52, 62, 72];
    const isCompra = [1, 3, 4, 11, 21, 31, 51, 61, 81, 91];

    return {
      columns: [
        {
          head: "Fecha",
          key: "",
          width: "15%",
          render: (row) => {
            return <div>{row.ftraspa.replaceAll("/", "-")}</div>;
          },
        },
        {
          head: "Precio",
          key: "vprecio",
          width: "15%",
        },
        {
          head: "operacion",
          key: "tip_operacion",
          width: "15%",
        },
        {
          head: "contraparte",
          key: "nrutcv",
          width: "15%",
          render: (row) => row.nrutcv + "-" + row.cdigcv,
        },
        {
          head: "cantidad de acciones",
          key: "",
          width: "20%",
          render: (row) => {
            const copera = Number(row.copera);
            if (isVenta.includes(copera)) return row.ac_vendidas;
            if (isCompra.includes(copera)) return row.ac_compradas;
            return row.ac_vendidas !== "0" ? row.ac_vendidas : row.ac_compradas;
          },
        },
        {
          head: "saldo final",
          key: "saldo",
          width: "20%",
        },
      ],
      rows: getMovementStatementDetail?.data ?? [],
    };
  }, [getMovementStatementDetail.data]);

  useEffect(() => {
    getMovementStatementDetail.reset();
    getMovementSummary.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!currentUser?.user?.rut_accionista) return;

    getSLMovementStatement.execute({
      params: {
        accionista: currentUser?.user?.rut_accionista,
      },
    });
  }, [currentUser.user]);

  return (
    <div className="px-[20px] py-[54px] md:px-[50px] flex flex-col">
      <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        Cartola de movimientos y saldos
      </h1>
      <form
        className="flex flex-col md:flex-row gap-[32px] mt-[54px] items-end justify-start"
        onSubmit={handleSubmit(onSubmit)}
      >
        <SimpleSelect
          classes="w-full md:w-[70%]"
          hasError={errors.emp}
          defaultValue="Seleccionar empresa"
          title="Empresa"
          isLoading={getSLMovementStatement.loading}
          floatError
          options={companyOptions}
          {...register("emp", { required: "Este campo es requerido" })}
        />

        <SimpleDatePicker
          defaultValue="Fecha"
          classes="w-full md:w-[15%] min-w-[170px]"
          title="Desde"
          floatError
          value={fromDate}
          hasError={errors.des}
          maxDate={new Date()}
          isLoading={getSLMovementStatement.loading}
          onSelect={(date) => {
            setValue("des", date);
            const nextHas = dayjs(date).add(3, "month");
            setValue("has", nextHas.isAfter(dayjs()) ? new Date() : nextHas.toDate());
          }}
          {...register("des", { required: "Este campo es requerido" })}
        />

        <SimpleDatePicker
          defaultValue="Fecha"
          classes="w-full md:w-[15%]  min-w-[170px]"
          title="Hasta"
          floatError
          hasError={errors.has}
          isLoading={getSLMovementStatement.loading}
          value={hasDate}
          maxDate={maxDate}
          minDate={fromDate}
          onSelect={(date) => {
            setValue("has", date);
          }}
          {...register("has", { required: "Este campo es requerido" })}
        />

        <Button
          type="submit"
          skeleton={getSLMovementStatement.loading}
          rounded="xl"
          border
          classes={`h-[52px] border-[#1A56DB] md:max-w-[116px]`}
        >
          <div className="flex gap-2 text-[#1A56DB]">
            <p className="font-bold">Buscar</p>
            <IconSearch size={24} />
          </div>
        </Button>
      </form>

      {(getMovementSummary.loading || getMovementStatementDetail.loading) && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {!getMovementSummary.loading &&
        !getMovementSummary.error &&
        getMovementSummary.data && (
          <>
            <h1 className="text-2xl font-bold mt-[48px]">
              Resumen de transacción de período
            </h1>
            <div className="mt-[18px]">
              {!getMovementSummary?.data?.error && (
                <BasicTable minW={"1250px"} data={summaryTable} tagCol={0} />
              )}
              <p className="text-sm text-[#1f2a37] mt-1">
                *Depósito Central de Valores
              </p>
            </div>
          </>
        )}
      {!getMovementStatementDetail.loading &&
        !getMovementStatementDetail.error &&
        getMovementStatementDetail.data && (
          <div>
            <div className="flex items-center justify-between mt-[48px]">
              <h1
                style={{
                  textWrap: "nowrap",
                }}
                className="text-2xl font-bold  w-max"
              >
                Transacciones del período
              </h1>
              {getMovementStatementDetail.data &&
                !getMovementStatementDetail?.data?.error && (
                  <div className="w-full flex justify-end ">
                    <Button
                      isLoading={downloadMovementStatement.loading}
                      onClick={onClickDownload}
                      rounded="xl"
                      border
                      type="button"
                      classes="h-[48px] border-[#1A56DB] w-full md:max-w-[242px] cursor-pointer "
                    >
                      <div className="flex gap-2 text-[#1A56DB]">
                        <p className="font-bold">{"Descargar cartola"}</p>

                        <IconDownload size={24} />
                      </div>
                    </Button>
                  </div>
                )}
            </div>
            {!getMovementStatementDetail?.data?.error && (
              <div className="mt-[18px]">
                <BasicTable
                  minW={"1250px"}
                  data={TransactionsTable}
                  tagCol={0}
                />
              </div>
            )}

            {!getMovementStatementDetail?.data?.length && (
              <InfoBox
                className="mt-4"
                title="Transacciones del período"
                message={`No se encontraron transacciones para el período seleccionado.`}
              />
            )}
          </div>
        )}
    </div>
  );
}
