import {
  IconCircleX,
  IconEdit,
  IconFileTypePdf,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Skeleton from "react-loading-skeleton";
import {
  useGetEssentialFactsByCompany,
  useSLEssentialFacts,
  useCreateEssentialFacts,
  useDeleteEssentialFacts,
} from "~/api/EssentialFacts.api";
import Button from "~/UI/atoms/Button/Button";
import SimpleDatePicker from "~/UI/atoms/DatePicker/DatePicket";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InputFile, Pagination } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";

const PaginationLimit = 12;

const ModalConfirmDelete = ({
  isOpen,
  onClose,
  onOk,
  isLoading,
  isDeleted = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOk: () => void;
  isLoading: boolean;
  isDeleted?: boolean;
}) => {
  return (
    <div
      className={`${
        isOpen
          ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
          : "hidden"
      } flex justify-center items-center`}
    >
      <div className="mx-[19px]  relative max-w-[384px] w-full h-full overflow-hidden max-h-max overflow-y-auto bg-white  rounded-2xl p-6 text-[#374151]">
        <IconCircleX
          className="text-t-primary absolute right-[12px] top-[12px] cursor-pointer"
          size={24}
          onClick={() => onClose()}
        />
        {isDeleted ? (
          <div>
            <h1 className="text-2xl text-t-primary text-center font-[700] ">
              Eliminación exitosa
            </h1>
          </div>
        ) : (
          <div>
            <p className="text-base text-t-secondary text-center mt-[8px]">
              ¿Esta seguro que desea eliminar este registro de hechos esenciales?
            </p>
          </div>
        )}

        <div className="flex   mt-6 gap-4 justify-center">
          {!isDeleted && (
            <Button
              disabled={isLoading}
              onClick={onClose}
              classes="h-[42px] max-w-[101px] bg-white border border-s-primary text-s-primary hover:bg-s-primary hover:text-white w-full rounded-2xl cursor-pointer"
            >
              Cancelar
            </Button>
          )}
          <Button
            disabled={isLoading}
            isLoading={isLoading}
            onClick={onOk}
            classes="h-[42px] max-w-[101px] bg-s-primary text-white w-full rounded-2xl cursor-pointer"
          >
            Aceptar
          </Button>
        </div>
      </div>
    </div>
  );
};

const ModalChangeSuccess = ({
  isOpen,
  onClose,
  onOk,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOk: () => void;
}) => {
  return (
    <div
      className={`${
        isOpen
          ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
          : "hidden"
      } flex justify-center items-center`}
    >
      <div className="mx-[19px]  relative max-w-[384px] w-full h-full overflow-hidden max-h-max overflow-y-auto bg-white  rounded-2xl p-6 text-[#374151]">
        <IconCircleX
          className="text-t-primary absolute right-[12px] top-[12px] cursor-pointer"
          size={24}
          onClick={() => onClose()}
        />
        <div>
          <h1 className="text-2xl text-t-primary text-center font-[700] ">
            Guardado con éxito
          </h1>
        </div>

        <div className="flex   mt-6 gap-4 justify-center">
          <Button
            onClick={onOk}
            classes="h-[42px] max-w-[101px] bg-s-primary text-white w-full rounded-2xl cursor-pointer"
          >
            Aceptar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default function HechosEsencialesPage() {
  const form = useForm();
  const formTable = useForm();
  const createEssentialFacts = useCreateEssentialFacts();
  const getEssentialFacts = useGetEssentialFactsByCompany();
  const deleteEssentialFacts = useDeleteEssentialFacts();
  const getSLEssentialFacts = useSLEssentialFacts();
  const [currentPage, setCurrentPage] = useState(1);
  const [isOpenModalChangeSuccess, setIsOpenModalChangeSuccess] =
    useState(false);
  const [isOpenModalConfirmDelete, setIsOpenModalConfirmDelete] =
    useState(false);
  const [id, setId] = useState("");
  const [fileName, setFileName] = useState("");
  const [loadingSkeleton, setLoadingSkeleton] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [sort, setSort] = useState("-fecha_documento");
  const [currentFilters, setCurrentFilters] = useState({
    cempre: "",
    desde: "",
    hasta: "",
  });

  const onSubmitTable = (data: any) => {
    setCurrentPage(1);
    setCurrentFilters({
      cempre: data.empresa,
      desde: data.from,
      hasta: data.to,
    });
    getEssentialFacts.execute({
      params: {
        limit: PaginationLimit,
        page: 1,
        cempre: data.empresa,
        desde: data.from,
        hasta: data.to,
        sort,
      },
    });
  };

  useEffect(() => {
    if (getEssentialFacts.isConsulted) {
      getEssentialFacts.execute({
        params: {
          limit: PaginationLimit,
          page: currentPage,
          cempre: currentFilters.cempre,
          desde: currentFilters.desde,
          hasta: currentFilters.hasta,
          sort,
        },
      });
    }
  }, [sort]);

  const isDeleted =
    deleteEssentialFacts.success && deleteEssentialFacts.isConsulted;

  const onSubmit = (data: any) => {
    if (!data.file) {
      form.setError("file", {
        type: "manual",
        message: "Debe seleccionar un archivo",
      });
      return;
    }
    const formData = new FormData();
    formData.append("empresa", data.empresa);
    formData.append(
      "fecha_documento",
      dayjs(data.fecha_documento).format("YYYY-MM-DD"),
    );
    formData.append("titulo", data.titulo);
    formData.append("file", data.file);
    createEssentialFacts.execute({
      headers: {
        "Content-Type": "multipart/form-data",
      },
      data: formData,
    });
  };

  const fecha_documento = form.watch("fecha_documento");
  const from = formTable.watch("from");

  useEffect(() => {
    getSLEssentialFacts.execute({});
    getEssentialFacts.execute({
      params: {
        limit: PaginationLimit,
        page: 1,
        cempre: "",
        sort,
      },
    });
  }, []);

  const handleQuery = (params?: { page?: number }) => {
    getEssentialFacts.execute({
      params: {
        limit: PaginationLimit,
        page: params?.page ?? currentPage,
        cempre: currentFilters.cempre,
        sort,
      },
    });
    setCurrentPage(params?.page ?? 1);
  };

  const handleFileChange = (file: File | null) => {
    if (file) {
      setFileName(file.name);
      form.setValue("file", file);
      form.clearErrors("file");
    } else {
      setFileName("");
      form.setError("file", {
        type: "manual",
        message: "Debe seleccionar un archivo",
      });
    }
  };

  const handleClickCancel = () => {
    form.reset();
    setFileName("");
    createEssentialFacts.reset();
  };

  const handleConfirmClickDelete = () => {
    if (isDeleted) {
      deleteEssentialFacts.reset();
      setIsOpenModalConfirmDelete(false);
      getEssentialFacts.execute({
        params: {
          limit: PaginationLimit,
          page: currentPage,
          cempre: currentFilters.cempre,
          sort,
        },
      });
    } else {
      deleteEssentialFacts.execute({
        params: {
          id,
        },
      });
    }
  };

  const handleClickDelete = (id: string) => {
    setId(id);
    setIsOpenModalConfirmDelete(true);
  };

  const filteredData = useMemo(() => {
    return getEssentialFacts?.data?.data ?? getEssentialFacts?.data ?? [];
  }, [getEssentialFacts.data]);

  const dataTable = useMemo(() => {
    return {
      columns: [
        {
          head: "Empresa",
          key: "empresa",
          width: "25%",
        },
        {
          head: "Fecha Documento",
          key: "fecha_documento",
          sort: true,
          width: "20%",
        },
        {
          head: "Título",
          key: "titulo",
          sort: true,
          render: (row: any) => (
            <div
              title={row.titulo}
              className="text-ellipsis overflow-hidden whitespace-nowrap"
            >
              {row.titulo}
            </div>
          ),
          width: "40%",
        },
        {
          head: "opciones",
          key: "options",
          width: "15%",
        },
      ],
      rows: filteredData?.map((item: any) => ({
        empresa:
          getSLEssentialFacts?.data?.empresas?.find(
            (e: any) => e.value === item.cempre || e.label === item.emp,
          )?.label ??
          item.emp ??
          "-",
        fecha_documento: dayjs(
          item.documentDate || item.fecha_documento,
        ).format("DD/MM/YYYY"),
        titulo: item.titulo ?? "-",
        options: (
          <div className="flex gap-2 items-center justify-around">
            {item.archivo && (
              <Button
                target="_blank"
                classes="w-[24px] h-[24px] !p-0 cursor-pointer"
                href={item.archivo.replace("?download", "")}
              >
                <IconFileTypePdf color="#134A80" size={24} />
              </Button>
            )}
            <Button
              classes="w-[24px] h-[24px] !p-0 cursor-pointer"
              href={`/dashboard/mantenedor/editando-hechos-esenciales?id=${item?.id}`}
            >
              <IconEdit color="#134A80" size={24} />
            </Button>
            <Button
              onClick={() => handleClickDelete(item?.id)}
              classes="w-[24px] h-[24px] !p-0 cursor-pointer"
            >
              <IconTrash color="#134A80" size={24} />
            </Button>
          </div>
        ),
      })),
    };
  }, [filteredData, getSLEssentialFacts.data]);

  useEffect(() => {
    if (isMounted) {
      setLoadingSkeleton(false);
    } else {
      setIsMounted(true);
    }
  }, [isMounted]);

  useEffect(() => {
    if (createEssentialFacts.success && createEssentialFacts.isConsulted) {
      setIsOpenModalChangeSuccess(true);
      setCurrentPage(1);
      getEssentialFacts.execute({
        params: {
          limit: PaginationLimit,
          page: 1,
          cempre: currentFilters.cempre,
          desde: currentFilters.desde,
          hasta: currentFilters.hasta,
          sort,
        },
      });
    }
  }, [createEssentialFacts.success && createEssentialFacts.isConsulted]);

  const [cachedYears, setCachedYears] = useState<{cod: string, val: string}[]>([]);

  useEffect(() => {
    const newYears = (getSLEssentialFacts.data as any)?.years;
    if (newYears && newYears.length > 0) {
      setCachedYears(newYears.map((y: any) => ({ cod: y.value, val: y.label })));
    }
  }, [getSLEssentialFacts.data]);

  const years = useMemo(() => {
    const data = (getSLEssentialFacts.data as any)?.years;
    if (!data) return [];
    return data.map((y: any) => ({ cod: y.value, val: y.label }));
  }, [getSLEssentialFacts.data]);

  const resetView = () => {
    form.reset();
    setFileName("");
    setCurrentPage(1);
    createEssentialFacts.reset();
    setIsOpenModalConfirmDelete(false);
    setIsOpenModalChangeSuccess(false);
  };

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Hechos Esenciales
      </h1>
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-2xl  font-bold text-[#134A80] mt-[33px]">
        Nuevo Hecho Esencial
      </h1>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-[24px] mt-[16px] grid grid-cols-1 md:grid-cols-10">
          <SimpleSelect
            options={getSLEssentialFacts?.data?.empresas?.map(
              (item: any) => ({
                cod: item?.value,
                val: item?.label,
              }),
            )}
            title="Empresa"
            defaultValue="Seleccionar empresa"
            floatError
            classes="md:col-span-6"
            hasError={form.formState.errors.empresa}
            {...form.register("empresa", {
              required: "Este campo es requerido",
            })}
          />
          <SimpleDatePicker
            classes="md:col-span-4"
            defaultValue="dd/mm/aaaa"
            title="Fecha Documento"
            value={fecha_documento}
            hasError={form.formState.errors.fecha_documento}
            floatError
            maxDate={new Date()}
            onSelect={(date) => form.setValue("fecha_documento", date)}
            {...form.register("fecha_documento", {
              required: "Este campo es requerido",
            })}
          />
          <SimpleInput
            classes="md:col-span-4"
            title="Título"
            placeholder="Título"
            hasError={form.formState.errors.titulo}
            {...form.register("titulo", {
              required: "Este campo es requerido",
            })}
          />
        </div>
        <div className="mt-[32px] flex flex-col md:flex-row items-center gap-4">
          {loadingSkeleton ? (
            <div className={`h-[52px] w-full md:w-[80%] mb-[4px]`}>
              <Skeleton width="100%" height={52} borderRadius={8} />
            </div>
          ) : (
            <InputFile
              classes="w-full md:w-[80%]"
              hasError={form.formState.errors.file}
              floatError
              fileName={fileName}
              onChangeFile={handleFileChange}
            />
          )}
          <div className="w-full md:w-[10%] min-w-[116px]">
            <Button
              type="button"
              onClick={handleClickCancel}
              rounded="xl"
              border
              disabled={createEssentialFacts.loading}
              classes="w-full min-w-[116px] h-[52px] border-[#1A56DB] cursor-pointer"
            >
              <div className="flex gap-2 text-[#1A56DB]">
                <p className="font-bold">Cancelar</p>
              </div>
            </Button>
          </div>

          {loadingSkeleton ? (
            <div className="w-full md:w-[10%] min-w-[116px] h-[52px]">
              <Skeleton width="100%" height={52} borderRadius={8} />
            </div>
          ) : (
            <Button
              type="submit"
              rounded="xl"
              border
              isLoading={createEssentialFacts.loading}
              classes="w-full md:w-[10%]  min-w-[116px] border-s-primary  h-[52px] bg-s-primary cursor-pointer"
            >
              <div className="flex gap-2 text-white">
                <p className="font-bold">Guardar</p>
              </div>
            </Button>
          )}
        </div>
      </form>
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-2xl  font-bold text-[#134A80] mt-[52px]">
        Hechos Esenciales
      </h1>
      <form
        className="flex flex-col md:flex-row gap-[32px] mt-[32px] items-end justify-start"
        onSubmit={formTable.handleSubmit(onSubmitTable)}
      >
        <SimpleSelect
          classes="w-full md:w-[70%]"
          defaultValue="Seleccionar empresa"
          title="Empresa"
          floatError
          options={[
            { cod: "", val: "Todas" },
            ...(getSLEssentialFacts?.data?.empresas?.map((item: any) => ({
              cod: item?.value,
              val: item?.label,
            })) ?? []),
          ]}
          {...formTable.register("empresa")}
        />

        <SimpleSelect
          defaultValue="Año"
          classes="w-full md:w-[15%] min-w-[170px]"
          title="Desde"
          hasError={formTable.formState.errors.from}
          floatError
          options={years}
          {...formTable.register("from")}
        />

        <SimpleSelect
          defaultValue="Año"
          classes="w-full md:w-[15%]  min-w-[170px]"
          title="Hasta"
          hasError={formTable.formState.errors.to}
          floatError
          options={years?.filter((item: any) => !from || item?.cod >= from)}
          {...formTable.register("to")}
        />

        <Button
          type="submit"
          rounded="xl"
          border
          classes={`h-[52px] border-[#1A56DB] w-full md:max-w-[116px]`}
        >
          <div className="flex gap-2 text-[#1A56DB]">
            <p className="font-bold">Buscar</p>
            <IconSearch size={24} />
          </div>
        </Button>
      </form>
      {getEssentialFacts.isConsulted && (
        <BasicTable
          classes="mt-[24px]"
          classesRow="h-[54px]"
          minW="1300px"
          data={dataTable}
          initialSort={{
            fecha_documento: false,
          }}
          onSort={(sort) => {
            setSort(`${sort.value ? "+" : "-"}${sort.key}`);
          }}
        />
      )}
      {getEssentialFacts?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {!!dataTable?.rows?.length && (
        <Pagination
          pages={
            getEssentialFacts.data?.pagination?.totalPages ??
            Math.ceil((dataTable?.rows?.length ?? 0) / PaginationLimit)
          }
          onChangePage={(page) => {
            setCurrentPage(page);
            handleQuery({
              page,
            });
          }}
          currentPage={currentPage}
          className="mt-auto"
        />
      )}
      <ModalConfirmDelete
        isOpen={isOpenModalConfirmDelete}
        onClose={() => setIsOpenModalConfirmDelete(false)}
        onOk={handleConfirmClickDelete}
        isLoading={deleteEssentialFacts.loading}
        isDeleted={isDeleted}
      />
      <ModalChangeSuccess
        isOpen={isOpenModalChangeSuccess}
        onClose={() => resetView()}
        onOk={() => {
          resetView();
        }}
      />
    </div>
  );
}
