import { IconDownload, IconFileInvoice } from "@tabler/icons-react";
import dayjs from "dayjs";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useGetEssentialFactsByCompany, useSLEssentialFacts } from "~/api";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox, Pagination } from "~/UI/molecules";

type EssentialFacts = {
  titulo: string;
  dateCreated: string;
  documentDate: string;
  archivo: string;
};
export default function App() {
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data: dataSelectEssentialFacts,
    execute: executeSLEssentialFacts,
    loading: isLoadSLEssentialFacts,
  } = useSLEssentialFacts();

  const {
    data: dataEssentialFacts,
    execute: executeEssentialFacts,
    loading: isLoadEssentialFacts,
    success: isSuccessEssentialFacts,
  } = useGetEssentialFactsByCompany();

  const onSelect = (e: ChangeEvent<HTMLSelectElement>) => {
    executeEssentialFacts({
      params: {
        cempre: e.target.value,
      },
    });
    setCurrentPage(1);
  };

  const totalPages = useMemo(() => {
    const list = dataEssentialFacts?.data ?? dataEssentialFacts;
    return list?.length
      ? Math.ceil(list.length / 7)
      : 0;
  }, [dataEssentialFacts]);

  const dataPaginated: EssentialFacts[] = useMemo(() => {
    const start = (currentPage - 1) * 7;
    const end = start + 7;
    const list = dataEssentialFacts?.data ?? dataEssentialFacts;
    return list?.slice(start, end);
  }, [dataEssentialFacts, currentPage]);

  useEffect(() => {
    executeSLEssentialFacts({});
    executeEssentialFacts({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="px-[20px] lg:px-[66px] pt-[54px] flex flex-col h-full">
      <h1 className="text-center lg:text-start mb-[50px] lg:mb-[32px] text-3xl font-bold text-s-primary">
        Hechos esenciales
      </h1>
      <div className="flex flex-col gap-4">
        <div className="flex gap-4">
          <SimpleSelect
            disabled={isLoadSLEssentialFacts}
            classes="w-[100%]"
            title="Empresa"
            options={dataSelectEssentialFacts || []}
            defaultValue="Seleccionar empresa"
            name="cempre"
            onChange={onSelect}
          />
        </div>
      </div>

      {!isLoadEssentialFacts &&
        !(dataEssentialFacts?.data ?? dataEssentialFacts)?.length &&
        isSuccessEssentialFacts && (
          <InfoBox
            className="mt-[32px]"
            title="Hechos esenciales"
            type="error"
            message="Esta empresa no posee hecho esencial cargado en el sistema"
          />
        )}

      {isLoadEssentialFacts && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}

      <div className="flex  mt-[42px] flex-col mb-[24px] lg:mb-[37px]">
        {!isLoadEssentialFacts &&
          !!dataPaginated?.length &&
          dataPaginated?.map((item, idx) => {
            const isLast = idx === dataPaginated.length - 1;
            return (
              <div key={`essential-fact-${item.titulo}`}>
                <div className="flex justify-between items-center ">
                  <div className="flex">
                    <div className="size-[172px ] flex">
                      <IconFileInvoice
                        className="text-s-secondary min-w-[32px]"
                        size={32}
                      />
                      <div className="flex flex-col ml-[16px]">
                        <h1 className="text-t-primary text-[16px] font-[700] leading-[24px] pb-[7px]">
                          {item.titulo}
                        </h1>
                        <p className="text-t-primary text-[14px] font-[400] leading-[21px]">
                          {dayjs(item.documentDate).format("DD/MM/YYYY")}
                        </p>
                      </div>
                    </div>
                  </div>
                  <a
                    href={item.archivo}
                    target="_blank"
                    className="flex ml-[8px] h-[24px] mb-[11.5px] mt-[11.5px] mr-[32px] gap-[8px] text-center items-center cursor-pointer"
                    rel="noreferrer"
                  >
                    <h1 className="text-s-secondary text-[14px] font-[700] leading-[24px]">
                      Descargar
                    </h1>
                    <IconDownload className="text-s-secondary" size={20} />
                  </a>
                </div>
                {!isLast && (
                  <div className="w-full border border-bor-primary border-solid mt-[24px] mb-[24px]" />
                )}
              </div>
            );
          })}
      </div>
      <Pagination
        pages={totalPages}
        onChangePage={setCurrentPage}
        currentPage={currentPage}
        className="mt-auto"
      />
    </div>
  );
}
