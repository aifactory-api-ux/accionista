import { IconFileTypePdf, IconSearch } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useGetDividendPaymentDate } from "~/api/DividendPaymentDate.api";
import { useDebounce } from "~/hooks";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { Pagination } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";

const PaginationLimit = 12;

const dividendTypesDic = {
  dividendo_definitivo: "Dividendo Definitivo",
  dividendo_provisorio: "Dividendo Provisorio",
  dividendo_adicional: "Dividendo Adicional",
  dividendo_estatuario: "Dividendo Estatuario",
  reparto: "Reparto",
  reparto_para_opcion_de_compra: "Reparto para Opción de Compra",
  dividendo_eventual: "Dividendo Eventual",
  dividendo_provisorio_copec: "Dividendo Provisorio Copec",
  disminucion_de_capital: "Disminución de Capital",
  dividendo_definitivo_adicional: "Dividendo Definitivo Adicional",
  dividendo_definitivo_copec: "Dividendo Definitivo Copec",
};
export default function App() {
  const DividendPaymentDate = useGetDividendPaymentDate();
  const [currentPage, setCurrentPage] = useState(1);
  const [sort, setSort] = useState("empresa,-fecha");
  const [searchValue, setSearchValue] = useState("");

  const searchText = useDebounce(searchValue, 500);

  useEffect(() => {
    DividendPaymentDate.execute({
      params: {
        limit: PaginationLimit,
        page: 1,
        ...(searchText ? { empresa: searchText } : {}),
        sort,
      },
    });
    setCurrentPage(1);
  }, [searchText, sort]);

  const handleQuery = (params?: { page?: number; sort?: string }) => {
    const pageToFetch = params?.page ?? 1;

    DividendPaymentDate.execute({
      params: {
        limit: PaginationLimit,
        page: pageToFetch,
        ...(searchText ? { empresa: searchText } : {}),
        sort: params?.sort ?? sort,
      },
    });
    setCurrentPage(pageToFetch);
  };

  const dataTable = useMemo(() => {
    return {
      columns: [
        {
          head: "Empresa",
          key: "empresa",
          width: "40%",
          sort: true,
        },
        {
          head: "Fecha de Pago",
          key: "fecha",
          width: "20%",
          sort: true,
        },
        {
          head: "Tipo de Dividendo",
          key: "tipo_dividendo",
          sort: true,
          width: "20%",
        },
        {
          head: "Documento",
          key: "document",
          width: "20%",
        },
      ],
      rows: DividendPaymentDate.data?.data?.map((item, idx) => ({
        empresa: item?.empresa,
        fecha: dayjs(item?.fecha).format("DD/MM/YYYY"),
        tipo_dividendo: dividendTypesDic[item?.tipo_dividendo] ?? "-",
        document: (
          <Button
            target="_blank"
            classes="w-[24px] h-[24px] !p-0 cursor-pointer"
            href={item?.document}
          >
            <IconFileTypePdf color="#1C64F2" size={24} />
          </Button>
        ),
      })),
    };
  }, [DividendPaymentDate.data]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Fecha de pago de dividendos
      </h1>

      <div className="flex items-end gap-4 my-8 w-full xl:max-w-[365px]">
        <SimpleInput
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          inputClass="!py-[8px] !px-[16px] !h-[37px]"
          title=""
          placeholder="Buscar empresa"
          endIcon={<IconSearch size={12} className="text-t-secondary" />}
        />
      </div>

      <BasicTable
        initialSort={{
          empresa: true,
        }}
        onSort={(sort) => {
          setSort(`${sort.value ? "" : "-"}${sort.key}`);
        }}
        classesRow="h-[54px]"
        data={dataTable}
      />
      {DividendPaymentDate?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      <Pagination
        pages={DividendPaymentDate.data?.pagination?.totalPages}
        onChangePage={(page) => {
          setCurrentPage(page);
          handleQuery({
            page,
          });
        }}
        currentPage={currentPage}
        className="mt-auto"
      />
    </div>
  );
}
