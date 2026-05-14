import React, { useMemo, useState } from "react";
import BasicTable from "../BasicTable";
import Button from "../../../atoms/Button/Button";
import { numberFormat } from "../../../../utils";

const dataColumns = [
  {
    head: "Periodo",
    key: "periodo",
  },
  {
    head: "Precio Promedio (CLP)",
    key: "precioPromedio",
  },
  {
    head: "Acciones transadas (Unidades)",
    key: "acciones",
  },
  {
    head: "Monto total (CLP)",
    key: "total",
  },
  {
    head: "Presencia Bursatil",
    key: "presencia",
  },
];

type StatisticalTableProps = {
  dataTable?: {
    title: string;
    data: {
      id: number;
      period: string;
      price: number;
      sharesTransacted: number;
      totalAmount: number;
      stockMarketPresence: number;
    }[];
  }[];

  years?: string[];
};

const StatisticalTable = ({
  dataTable = [],
  years = [],
}: StatisticalTableProps) => {
  const [yearSelected, setYearSelected] = useState("2023");

  const dataParsed = useMemo(() => {
    const currentData = dataTable.find(
      (data) => String(data.title) === String(yearSelected)
    );

    const isArray = Array.isArray(currentData?.data);

    if (!currentData || !isArray) return [];

    const data = isArray
      ? currentData.data?.map((data) => ({
          id: data.id,
          periodo: data.period,
          precioPromedio: numberFormat(data.price),
          acciones: numberFormat(data.sharesTransacted),
          total: numberFormat(data.totalAmount),
          presencia: `${data.stockMarketPresence || 0}%`,
        }))
      : [];

    return data;
  }, [dataTable, yearSelected]);

  return (
    <div>
      <div className="flex justify-between items-end mt-[40px] flex-wrap gap-4">
        <div className="w-full sm:w-[170px]">
          <label
            htmlFor="filer-year"
            className="block mb-2 text-s-secondary font-bold text-base"
          >
            Año
          </label>
          <select
            value={yearSelected}
            onChange={(e) => setYearSelected(e.target.value)}
            id="filer-year"
            className="h-[46px] bg-s-white border border-bor-primary text-t-primary text-base rounded-lg focus:ring-s-secondary focus:border-s-secondary block w-full py-[11px] px-[20px] outline-hidden cursor-pointer"
          >
            {years.map((year, idx) => (
              <option key={`${idx}-${year}`} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-[170px]">
          <Button
            border
            rounded="full"
            classes="text-s-secondary border-s-secondary hover:bg-s-secondary hover:text-white h-[40px] w-full sm:w-[170px]"
            href={`/${yearSelected}.xlsx`}
          >
            Descargar excel
          </Button>
        </div>
      </div>
      <div
        key={`table-${yearSelected}`}
        className="show-content my-[32px] overflow-x-auto"
      >
        <BasicTable
          classes="min-w-max w-full"
          data={{
            columns: dataColumns,
            rows: dataParsed,
          }}
          hightlightLastRow
          hightlightCol="periodo"
        />
      </div>
    </div>
  );
};

export default StatisticalTable;
