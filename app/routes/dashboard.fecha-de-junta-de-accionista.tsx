import { IconFileTypePdf, IconSearch } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useGetShareholdersMeetingDate } from "~/api/ShareholdersMeetingDate.api";
import { useDebounce } from "~/hooks";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { Pagination } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";

const PaginationLimit = 12;

export default function App() {
  const ShareholdersMeetingDate = useGetShareholdersMeetingDate();
  const [currentPage, setCurrentPage] = useState(1);
  const [sort, setSort] = useState("empresa,-fecha");
  const [searchValue, setSearchValue] = useState("");

  const searchText = useDebounce(searchValue, 500);
  useEffect(() => {
    ShareholdersMeetingDate.execute({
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

    ShareholdersMeetingDate.execute({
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
          head: "Fecha",
          key: "fecha",
          width: "20%",
          sort: true,
        },
        {
          head: "Tipo de Junta",
          key: "tipo_junta",
          sort: true,
          width: "20%",
        },
        {
          head: "Documento",
          key: "document",
          width: "20%",
        },
      ],
      rows: ShareholdersMeetingDate.data?.data?.map((item, idx) => ({
        empresa: item?.empresa,
        fecha: dayjs(item?.fecha).format("DD/MM/YYYY"),
        tipo_junta: (
          <div
            className={`capitalize w-min h-[25px] rounded-lg px-[12px] py-[2px] text-center text-sm ${
              item.tipo_junta === "ordinaria"
                ? "bg-[#EDEBFE] text-[#5521B5]"
                : "bg-[#E1EFFE] text-[#1E429F]"
            }`}
          >
            {item?.tipo_junta}
          </div>
        ),
        document: item?.documento ? (
          <Button
            target="_blank"
            classes="w-[24px] h-[24px] !p-0 cursor-pointer"
            href={item?.document}
          >
            <IconFileTypePdf color="#1C64F2" size={24} />
          </Button>
        ) : (
          ""
        ),
      })),
    };
  }, [ShareholdersMeetingDate.data]);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Fecha junta de accionistas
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
      {ShareholdersMeetingDate?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      <Pagination
        pages={ShareholdersMeetingDate.data?.pagination?.totalPages}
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
