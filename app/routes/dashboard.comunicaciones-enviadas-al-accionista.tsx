import { IconDownload, IconFileInvoice } from "@tabler/icons-react";
import dayjs from "dayjs";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useSLEssentialFacts } from "~/api";
import {
  useGetShareholderCommunications,
  useSLComunications,
} from "~/api/ShareholderCommunications.api";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox, Pagination } from "~/UI/molecules";

const PaginationLimit = 6;

export default function App() {
  const ShareholderCommunication = useGetShareholderCommunications();
  const GetCompanies = useSLComunications();
  const [currentPage, setCurrentPage] = useState(1);

  const currentCompanies = useMemo(() => {
    return GetCompanies.data?.empresas?.map((item) => ({
      cod: item.value,
      val: item.label,
    }));
  }, [GetCompanies.data]);

  const onChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;

    const currentCompany = currentCompanies?.find(
      (company) => String(company.cod) === String(value),
    );

    handleQuery({
      company: currentCompany?.val === "Todas" ? "" : currentCompany?.val,
      page: 1,
    });

    setCurrentPage(1);
  };

  const handleQuery = (params?: {
    page?: number;
    sort?: string;
    company?: string;
  }) => {
    ShareholderCommunication.execute({
      params: {
        limit: PaginationLimit,
        page: params?.page ?? currentPage,
        empresa: params?.company,
        sort: "-date_created",
      },
    });
  };

  useEffect(() => {
    handleQuery();
    GetCompanies.execute({});
  }, []);

  return (
    <div className="px-[20px] lg:px-[66px] pt-[54px] flex flex-col h-full">
      <h1 className="text-center lg:text-start mb-[50px] lg:mb-[32px] text-3xl font-bold text-s-primary">
        Comunicaciones enviadas al accionista
      </h1>

      <p className="text-lg font-[400] text-[#1F2A37]">
        A través de esta sección usted{" "}
        <b className="font-[700]">
          podrá visualizar las comunicaciones enviadas al accionista
        </b>{" "}
        según la sociedad. Para ello, busque la Sociedad Anónima que desea
        consultar y luego se desplegarán las comunicaciones disponibles.
      </p>

      <div className="flex items-end gap-4 mt-8">
        <SimpleSelect
          classes="w-[100%]"
          title="Empresa"
          defaultValue="Seleccionar empresa"
          name="empresa"
          options={[...(currentCompanies ?? [])]}
          onChange={onChange}
        />
      </div>

      {ShareholderCommunication?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}

      {!ShareholderCommunication?.data?.data?.length &&
        !ShareholderCommunication.loading && (
          <InfoBox
            className="mt-4"
            title="No se encontraron comunicaciones disponibles"
            type="error"
            message="No se encontraron comunicaciones disponibles para la empresa seleccionada"
          />
        )}

      <div className="flex  mt-[42px] flex-col mb-[24px] lg:mb-[37px]">
        {ShareholderCommunication?.data?.data?.map((item, idx) => {
          const isLast =
            idx === ShareholderCommunication?.data?.data?.length - 1;
          return (
            <div key={`essential-fact-${item.empresa}`}>
              <div className="flex justify-between items-center ">
                <div className="flex">
                  <div className="size-[172px ] flex">
                    <IconFileInvoice
                      className="text-s-secondary min-w-[32px]"
                      size={32}
                    />
                    <div className="flex flex-col ml-[16px]">
                      <h1 className="text-t-primary text-[16px] font-[700] leading-[24px] pb-[7px]">
                        {item.title}
                      </h1>
                      <p className="text-t-primary text-[14px] font-[400] leading-[21px]">
                        {dayjs(item.fecha).format("DD/MM/YYYY")}
                      </p>
                    </div>
                  </div>
                </div>
                <a
                  href={item.document}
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
        pages={ShareholderCommunication.data?.pagination?.totalPages}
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
