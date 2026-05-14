import {
  IconCircleX,
  IconEdit,
  IconFileTypePdf,
  IconInfoCircle,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { get } from "node_modules/axios/index.cjs";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Skeleton from "react-loading-skeleton";
import {
  usecreateShareholdersMeetingDate,
  usedeleteShareholdersMeetingDate,
  usegetShareholdersMeetingDate,
  useGetSLDividendPaymentDate,
} from "~/api/DividendPaymentDate.api";
import {
  useCreateComunication,
  useDeleteComunication,
  useGetComunications,
  useSLComunications,
  useSLComunicationsOnlyFile,
} from "~/api/ShareholderCommunications.api";
import Button from "~/UI/atoms/Button/Button";
import SimpleDatePicker from "~/UI/atoms/DatePicker/DatePicket";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InputFile, Pagination } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";

const PaginationLimit = 12;

const ModalConfirmDeleteMeeting = ({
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
              ¿Está usted seguro que desea eliminar este registro de comunicados
              al accionista?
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

export default function FechaPagoDividendoPage() {
  const form = useForm();
  const formTable = useForm();
  const createComunication = useCreateComunication();
  const getComunications = useGetComunications();
  const deleteComunication = useDeleteComunication();
  const getSLComunications = useSLComunications();
  const getSLComunicationsOnlyFile = useSLComunicationsOnlyFile();
  const [currentPage, setCurrentPage] = useState(1);
  const [isOpenModalChangeSuccess, setIsOpenModalChangeSuccess] =
    useState(false);
  const [isOpenModalConfirmDelete, setIsOpenModalConfirmDelete] =
    useState(false);
  const [id, setId] = useState("");
  const [fileName, setFileName] = useState("");
  const [loadingSkeleton, setLoadingSkeleton] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [sort, setSort] = useState("-fecha");
  const [currentFilters, setCurrentFilters] = useState({
    empresa: "",
  });

  const onSubmitTable = (data: any) => {
    setCurrentPage(1);
    setCurrentFilters({
      empresa: data.empresa === "Todas" ? "" : data.empresa,
    });
    getComunications.execute({
      params: {
        limit: PaginationLimit,
        page: 1,
        empresa: data.empresa === "Todas" ? "" : data.empresa,
        sort,
      },
    });
  };

  useEffect(() => {
    if (getComunications.isConsulted) {
      getComunications.execute({
        params: {
          limit: PaginationLimit,
          page: currentPage,
          ...currentFilters,
          sort,
        },
      });
    }
  }, [sort]);

  const isDeleted =
    deleteComunication.success && deleteComunication.isConsulted;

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
    formData.append("fecha", dayjs(data.fecha).format("YYYY-MM-DD"));
    formData.append("title", data.title);
    formData.append("file", data.file);
    createComunication.execute({
      headers: {
        "Content-Type": "multipart/form-data",
      },
      data: formData,
    });
  };
  const fecha = form.watch("fecha");

  useEffect(() => {
    getSLComunications.execute({
      params: {
        "only-file": false,
      },
    });
    getSLComunicationsOnlyFile.execute({
      params: {
        "only-file": true,
      },
    });
  }, []);

  const handleQuery = (params?: { page?: number; sort?: string }) => {
    getComunications.execute({
      params: {
        limit: PaginationLimit,
        page: params?.page ?? currentPage,
        sort,
        ...currentFilters,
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
    createComunication.reset();
  };

  const handleConfirmClickDelete = () => {
    if (isDeleted) {
      deleteComunication.reset();
      setIsOpenModalConfirmDelete(false);
      getComunications.execute({
        params: {
          limit: PaginationLimit,
          page: currentPage,
          ...currentFilters,
          sort,
        },
      });
    } else {
      deleteComunication.execute({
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

  const dataTable = useMemo(() => {
    return {
      columns: [
        {
          head: "Empresa",
          key: "empresa",
          width: "35%",
          sort: true,
        },
        {
          head: "Fecha",
          key: "fecha",
          sort: true,
          width: "15%",
        },
        {
          head: "Descripción",
          key: "title",
          width: "35%",
          render: (row: any) => (
            <div
              title={row.descripcion}
              className="text-ellipsis overflow-hidden whitespace-nowrap"
            >
              {row.title}
            </div>
          ),
        },
        {
          head: "opciones",
          key: "options",
          width: "15%",
        },
      ],
      rows: getComunications?.data?.data?.map((item: any) => {
        return {
          empresa: item?.empresa,
          fecha: dayjs(item?.fecha ?? item?.date_created).format("DD/MM/YYYY"),
          title: item?.title,
          options: (
            <div className="flex gap-2 items-center justify-around">
              {item.documento && (
                <Button
                  target="_blank"
                  classes="w-[24px] h-[24px] !p-0 cursor-pointer"
                  href={item?.document}
                >
                  <IconFileTypePdf color="#134A80" size={24} />
                </Button>
              )}

              <Button
                classes="w-[24px] h-[24px] !p-0 cursor-pointer"
                href={`/dashboard/mantenedor/editando-comunicados-al-accionista?id=${item?.id}`}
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
        };
      }),
    };
  }, [getComunications.data]);

  useEffect(() => {
    if (isMounted) {
      setLoadingSkeleton(false);
    } else {
      setIsMounted(true);
    }
  }, [isMounted]);
  useEffect(() => {
    formTable.setValue("empresa", "Todas");
    getComunications.execute({
      params: {
        limit: PaginationLimit,
        page: 1,
        empresa: "",
        sort,
      },
    });
  }, []);

  useEffect(() => {
    if (createComunication.success && createComunication.isConsulted) {
      setIsOpenModalChangeSuccess(true);
    }
  }, [createComunication.success && createComunication.isConsulted]);

  const resetView = () => {
    form.reset();
    setFileName("");
    setCurrentPage(1);
    createComunication.reset();
    setIsOpenModalConfirmDelete(false);
    setIsOpenModalChangeSuccess(false);
    getComunications.execute({
      params: {
        limit: PaginationLimit,
        page: 1,
        ...currentFilters,
        sort,
      },
    });
  };
  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Mantenedor comunicados al accionista
      </h1>
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-2xl  font-bold text-[#134A80] mt-[33px]">
        Nuevo comunicado al accionista
      </h1>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-[24px] mt-[16px] grid grid-cols-1 md:grid-cols-10">
          <SimpleSelect
            options={getSLComunications?.data?.empresas
              ?.filter((item: any) => item.label !== "Todas")
              .map((item: any) => ({
                cod: item?.value,
                val: item?.label,
              }))}
            title="Empresa"
            defaultValue="Seleccionar empresa"
            floatError
            classes="col-span-10 md:col-span-8"
            hasError={form.formState.errors.empresa}
            {...form.register("empresa", {
              required: "Este campo es requerido",
            })}
          />
          <SimpleDatePicker
            classes="col-span-10 md:col-span-2"
            defaultValue="dd/mm/aaaa"
            title="Fecha"
            value={fecha}
            floatError
            hasError={form.formState.errors.fecha}
            onSelect={(date) => form.setValue("fecha", date)}
            {...form.register("fecha", {
              required: "Este campo es requerido",
            })}
          />
          <SimpleInput
            classes="col-span-10 md:col-span-4"
            title="Descripción"
            placeholder="Descripción"
            hasError={form.formState.errors.title}
            {...form.register("title", {
              required: "Este campo es requerido",
            })}
          />

          <div className=" flex flex-col md:flex-row items-center gap-4 col-span-10 md:col-span-6">
            {loadingSkeleton ? (
              <div className={`h-[52px] w-full md:w-full mb-[4px]`}>
                <Skeleton width="100%" height={52} borderRadius={8} />
              </div>
            ) : (
              <div className="w-full">
                <div className="mb-[8px] text-sm">Subir archivo</div>
                <InputFile
                  classes="w-full md:w-full"
                  hasError={form.formState.errors.file}
                  floatError
                  fileName={fileName}
                  onChangeFile={handleFileChange}
                />
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-4 justify-end mt-[32px]">
          <div className="w-full md:w-[10%] min-w-[116px]">
            <Button
              type="button"
              onClick={handleClickCancel}
              rounded="xl"
              border
              disabled={createComunication.loading}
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
              isLoading={createComunication.loading}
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
        Visualización comunicados al accionista
      </h1>
      <form
        className="flex flex-col md:flex-row gap-[32px] mt-[32px] items-end justify-start"
        onSubmit={formTable.handleSubmit(onSubmitTable)}
      >
        <SimpleSelect
          classes="w-full md:w-[100%]"
          defaultValue="Todas"
          title="Empresa"
          value={formTable.watch("empresa")}
          floatError
          options={getSLComunicationsOnlyFile?.data?.empresas?.map(
            (item: any) => ({
              cod: item?.label,
              val: item?.label,
            }),
          )}
          {...formTable.register("empresa")}
        />

        <Button
          type="submit"
          rounded="xl"
          border
          classes={`h-[52px] border-[#1A56DB] w-full md:max-w-[116px] cursor-pointer`}
        >
          <div className="flex gap-2 text-[#1A56DB]">
            <p className="font-bold">Buscar</p>
            <IconSearch size={24} />
          </div>
        </Button>
      </form>
      {getComunications.isConsulted && (
        <BasicTable
          classes="mt-[24px]"
          classesRow="h-[54px]"
          data={dataTable}
          initialSort={{
            fecha: false,
          }}
          onSort={(sort) => {
            setSort(`${sort.value ? "+" : "-"}${sort.key}`);
          }}
        />
      )}
      {getComunications?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {!!dataTable?.rows?.length && (
        <Pagination
          pages={getComunications.data?.pagination?.totalPages}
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
      <ModalConfirmDeleteMeeting
        isOpen={isOpenModalConfirmDelete}
        onClose={() => setIsOpenModalConfirmDelete(false)}
        onOk={handleConfirmClickDelete}
        isLoading={deleteComunication.loading}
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
