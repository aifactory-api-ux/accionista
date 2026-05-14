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
  useCreateDividendPaymentDate,
  useDeleteDividendPaymentDate,
  useGetDividendPaymentDate,
  useGetSLDividendPaymentDate,
} from "~/api/DividendPaymentDate.api";
import Button from "~/UI/atoms/Button/Button";
import SimpleDatePicker from "~/UI/atoms/DatePicker/DatePicket";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InputFile, Pagination } from "~/UI/molecules";
import BasicTable from "~/UI/organisms/Tables/BasicTable";

const dividendTypesDic: Record<string, string> = {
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

const PaginationLimit = 12;

const ModalConfirmDeleteDividend = ({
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
              ¿Esta seguro que desea eliminar este registro de pago de
              dividendos?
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
  const createDividendPaymentDate = useCreateDividendPaymentDate();
  const getDividendPaymentDate = useGetDividendPaymentDate();
  const deleteDividendPaymentDate = useDeleteDividendPaymentDate();
  const getSLDividendPaymentDate = useGetSLDividendPaymentDate();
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
    desde: "",
    hasta: "",
  });
  const onSubmitTable = (data: any) => {
    setCurrentPage(1);
    setCurrentFilters({
      empresa: data.empresa,
      desde: data.from,
      hasta: data.to,
    });
    getDividendPaymentDate.execute({
      params: {
        limit: PaginationLimit,
        page: 1,
        empresa: data.empresa,
        desde: data.from,
        hasta: data.to,
        sort,
      },
    });
  };

  useEffect(() => {
    if (getDividendPaymentDate.isConsulted) {
      getDividendPaymentDate.execute({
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
    deleteDividendPaymentDate.success && deleteDividendPaymentDate.isConsulted;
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
    formData.append(
      "fecha_cierre",
      dayjs(data.fecha_cierre).format("YYYY-MM-DD"),
    );
    formData.append("tipo_dividendo", data.tipo_dividendo);
    formData.append("descripcion", data.descripcion);
    formData.append("file", data.file);
    createDividendPaymentDate.execute({
      headers: {
        "Content-Type": "multipart/form-data",
      },
      data: formData,
    });
    // Aquí puedes manejar el envío del formulario, como hacer una solicitud a la API
  };
  const fecha = form.watch("fecha");
  const fecha_cierre = form.watch("fecha_cierre");
  const from = formTable.watch("from");
  useEffect(() => {
    getSLDividendPaymentDate.execute({});
  }, []);

  const handleQuery = (params?: { page?: number; sort?: string }) => {
    getDividendPaymentDate.execute({
      params: {
        limit: PaginationLimit,
        page: params?.page ?? currentPage,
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
    createDividendPaymentDate.reset();
  };

  const handleConfirmClickDelete = () => {
    if (isDeleted) {
      deleteDividendPaymentDate.reset();
      setIsOpenModalConfirmDelete(false);
      getDividendPaymentDate.execute({
        params: {
          limit: PaginationLimit,
          page: currentPage,
          ...currentFilters,
          sort,
        },
      });
    } else {
      deleteDividendPaymentDate.execute({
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
          width: "18%",
        },
        {
          head: "Fecha de cierre",
          key: "fecha_cierre",
          sort: true,
          width: "12%",
        },
        {
          head: "Fecha de Pago",
          key: "fecha",
          width: "12%",
          sort: true,
        },
        {
          head: "Descripción",
          key: "tipo_dividendo",
          sort: true,
          render: (row: any) => (
            <div
              title={row.tipo_dividendo}
              className="text-ellipsis overflow-hidden whitespace-nowrap"
            >
              {row.tipo_dividendo}
            </div>
          ),
          width: "43%",
        },
        {
          head: "opciones",
          key: "options",
          width: "15%",
        },
      ],
      rows: getDividendPaymentDate?.data?.data?.map((item: any) => ({
        empresa: item?.empresa,
        fecha: dayjs(item?.fecha).format("DD/MM/YYYY"),
        tipo_dividendo:
          (dividendTypesDic[item?.tipo_dividendo] ?? "-") +
          ` ${item?.descripcion ?? ""}`,
        fecha_cierre: item?.fecha_cierre
          ? dayjs(item?.fecha_cierre).format("DD/MM/YYYY")
          : "-",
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
              href={`/dashboard/mantenedor/editando-fecha-de-pago-dividendos?id=${item?.id}`}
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
  }, [getDividendPaymentDate.data]);

  useEffect(() => {
    if (isMounted) {
      setLoadingSkeleton(false);
    } else {
      setIsMounted(true);
    }
  }, [isMounted]);

  useEffect(() => {
    if (
      createDividendPaymentDate.success &&
      createDividendPaymentDate.isConsulted
    ) {
      setIsOpenModalChangeSuccess(true);
    }
  }, [
    createDividendPaymentDate.success && createDividendPaymentDate.isConsulted,
  ]);

  const resetView = () => {
    form.reset();
    setFileName("");
    setCurrentPage(1);
    createDividendPaymentDate.reset();
    setIsOpenModalConfirmDelete(false);
    setIsOpenModalChangeSuccess(false);
  };
  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Fecha de pago dividendos
      </h1>
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-2xl  font-bold text-[#134A80] mt-[33px]">
        Nueva fecha de pago de dividendos
      </h1>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-[24px] mt-[16px] grid grid-cols-1 md:grid-cols-10">
          <SimpleSelect
            options={getSLDividendPaymentDate?.data?.empresas?.map(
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
            classes="md:col-span-2"
            defaultValue="dd/mm/aaaa"
            title="Fecha de cierre"
            value={fecha_cierre}
            hasError={form.formState.errors.fecha_cierre}
            floatError
            maxDate={fecha}
            withoutMaxDate={!fecha}
            onSelect={(date) => form.setValue("fecha_cierre", date)}
            {...form.register("fecha_cierre", {
              required: "Este campo es requerido",
              validate: (value) => {
                const fechaJunta = form.getValues("fecha");
                if (fechaJunta && dayjs(value).isAfter(dayjs(fechaJunta))) {
                  return "La fecha de cierre no puede ser mayor a la fecha de pago";
                }
                return true;
              },
            })}
          />
          <SimpleDatePicker
            classes="md:col-span-2"
            defaultValue="dd/mm/aaaa"
            title="Fecha de pago"
            value={fecha}
            floatError
            minDate={fecha_cierre}
            withoutMaxDate
            hasError={form.formState.errors.fecha}
            onSelect={(date) => form.setValue("fecha", date)}
            {...form.register("fecha", {
              required: "Este campo es requerido",
              validate: (value) => {
                const fechaCierre = form.getValues("fecha_cierre");
                if (fechaCierre && dayjs(value).isBefore(dayjs(fechaCierre))) {
                  return "La fecha de pago no puede ser menor a la fecha de cierre";
                }
                return true;
              },
            })}
          />
          <SimpleSelect
            options={getSLDividendPaymentDate?.data?.tipoDividendos?.map(
              (item: any) => ({
                cod: item?.value,
                val: item?.label,
              }),
            )}
            classes="md:col-span-4"
            title="Tipo de dividendo"
            defaultValue="Seleccione un tipo de dividendo"
            hasError={form.formState.errors.tipo_dividendo}
            floatError
            {...form.register("tipo_dividendo", {
              required: "Este campo es requerido",
            })}
          />
          <SimpleInput
            classes="md:col-span-6"
            title="Descripción"
            placeholder="Descripción"
            hasError={form.formState.errors.descripcion}
            {...form.register("descripcion", {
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
              disabled={createDividendPaymentDate.loading}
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
              isLoading={createDividendPaymentDate.loading}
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
        Pago de dividendos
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
          options={getSLDividendPaymentDate?.data?.empresas?.map(
            (item: any) => ({
              cod: item?.label,
              val: item?.label,
            }),
          )}
          {...formTable.register("empresa", {
            required: "Este campo es requerido",
          })}
        />

        <SimpleSelect
          defaultValue="Año"
          classes="w-full md:w-[15%] min-w-[170px]"
          title="Desde"
          hasError={formTable.formState.errors.from}
          floatError
          options={getSLDividendPaymentDate?.data?.years?.map((item: any) => ({
            cod: item?.value,
            val: item?.label,
          }))}
          {...formTable.register("from", {
            required: "Este campo es requerido",
          })}
        />

        <SimpleSelect
          defaultValue="Año"
          classes="w-full md:w-[15%]  min-w-[170px]"
          title="Hasta"
          hasError={formTable.formState.errors.to}
          floatError
          options={getSLDividendPaymentDate?.data?.years
            ?.filter((item: any) => item?.value >= from)
            ?.map((item: any) => ({
              cod: item?.value,
              val: item?.label,
            }))}
          {...formTable.register("to", {
            required: "Este campo es requerido",
          })}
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
      {getDividendPaymentDate.isConsulted && (
        <BasicTable
          classes="mt-[24px]"
          classesRow="h-[54px]"
          minW="1300px"
          data={dataTable}
          initialSort={{
            fecha: false,
          }}
          onSort={(sort) => {
            setSort(`${sort.value ? "+" : "-"}${sort.key}`);
          }}
        />
      )}
      {getDividendPaymentDate?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {!!dataTable?.rows?.length && (
        <Pagination
          pages={getDividendPaymentDate.data?.pagination?.totalPages}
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
      <ModalConfirmDeleteDividend
        isOpen={isOpenModalConfirmDelete}
        onClose={() => setIsOpenModalConfirmDelete(false)}
        onOk={handleConfirmClickDelete}
        isLoading={deleteDividendPaymentDate.loading}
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
