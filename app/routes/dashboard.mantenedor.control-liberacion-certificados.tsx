import {
  IconCircleX,
  IconDownload,
  IconEdit,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { Form, useForm } from "react-hook-form";
import Skeleton from "react-loading-skeleton";
import {
  useDeleteControlEmisionCertificados,
  useGetCompanies,
  useGetControlEmisionCertificados,
  usePostControlEmisionCertificados,
  usePostUploadMassiveControlEmisionCertificados,
} from "~/api/CertificateIssuanceControl";
import Button from "~/UI/atoms/Button/Button";
import SimpleDatePicker from "~/UI/atoms/DatePicker/DatePicket";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import SimpleSelect from "~/UI/atoms/Select/SimpleSelect";
import { InfoBox, InputFile, Pagination } from "~/UI/molecules";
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

const PaginationLimit = 26;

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
              ¿Esta seguro que desea eliminar este registro de Control
              Liberación Certificados?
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

export default function ControlLiberacionCertificadosPage() {
  const form = useForm({
    mode: "onChange",
  });

  const formTable = useForm();
  const postControlEmisionCertificados = usePostControlEmisionCertificados();
  const getControlEmisionCertificados = useGetControlEmisionCertificados();
  const deleteControlEmisionCertificados =
    useDeleteControlEmisionCertificados();
  const getCompanies = useGetCompanies();
  const postUploadMassiveControlEmisionCertificados =
    usePostUploadMassiveControlEmisionCertificados();
  const [currentPage, setCurrentPage] = useState(1);
  const [hasErrorsUploadFile, setHasErrorsUploadFile] = useState(false);
  const [isOpenModalChangeSuccess, setIsOpenModalChangeSuccess] =
    useState(false);
  const [isOpenModalConfirmDelete, setIsOpenModalConfirmDelete] =
    useState(false);
  const [id, setId] = useState("");
  const [fileName, setFileName] = useState("");
  const [loadingSkeleton, setLoadingSkeleton] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [sort, setSort] = useState("-id");
  const [currentFilters, setCurrentFilters] = useState<any>({});
  const onSubmitTable = (data: any) => {
    setCurrentPage(1);
    setCurrentFilters({
      empresa: data.empresa,
      year: data.year,
    });
    getControlEmisionCertificados.execute({
      params: {
        limit: PaginationLimit,
        page: 1,
        cempre: String(data.empresa),
        year: data.year,
        sort,
      },
    });
  };

  useEffect(() => {
    if (getControlEmisionCertificados.isConsulted) {
      getControlEmisionCertificados.execute({
        params: {
          ...currentFilters,
          limit: PaginationLimit,
          page: currentPage,
          cempre: currentFilters.empresa,
          sort,
        },
      });
    }
  }, [sort]);

  const isDeleted =
    deleteControlEmisionCertificados.success &&
    deleteControlEmisionCertificados.isConsulted;

  const onSubmit = (data: any) => {
    if (!data.empresa && !data.year) {
      form.setError("empresa", {
        type: "manual",
        message: "Debe seleccionar una empresa",
      });
      form.setError("year", {
        type: "manual",
        message: "Debe seleccionar un año",
      });
      return;
    }
    if (!data.empresa) {
      form.setError("empresa", {
        type: "manual",
        message: "Debe seleccionar una empresa",
      });
      return;
    }
    if (!data.year) {
      form.setError("year", {
        type: "manual",
        message: "Debe seleccionar un año",
      });
      return;
    }
    const payload = {
      cempre: data.empresa,
      year: data.year,
      fecha_cert_inv: data.fecha_cert_inv
        ? dayjs(data.fecha_cert_inv).format("YYYY-MM-DD")
        : undefined,
      fecha_cert_trib: data.fecha_cert_trib
        ? dayjs(data.fecha_cert_trib).format("YYYY-MM-DD")
        : undefined,
    };

    postControlEmisionCertificados.execute({
      data: payload,
    });
  };

  const fecha_cert_trib = form.watch("fecha_cert_trib");
  const fecha_cert_inv = form.watch("fecha_cert_inv");
  const year = form.watch("year");

  useEffect(() => {
    getCompanies.execute({});
    getControlEmisionCertificados.execute({
      params: {
        limit: PaginationLimit,
        page: currentPage,
        sort,
      },
    });
  }, []);

  const onClickUploadMassive = () => {
    const data = form.getValues();
    if (data.file) {
      setHasErrorsUploadFile(false);
      const formData = new FormData();
      formData.append("file", data.file);

      postUploadMassiveControlEmisionCertificados.execute({
        headers: {
          "Content-Type": "multipart/form-data",
        },
        data: formData,
        onSuccess: (resp) => {
          const haveErrors = resp?.data?.data?.errors?.length > 0;
          if (haveErrors) {
            setIsOpenModalChangeSuccess(false);
            setHasErrorsUploadFile(true);
            return;
          } else {
            setHasErrorsUploadFile(false);
            setIsOpenModalChangeSuccess(true);
          }
        },
        onError: () => {
          setHasErrorsUploadFile(true);
        },
      });
    }
  };

  const handleQuery = (params?: { page?: number; sort?: string }) => {
    getControlEmisionCertificados.execute({
      params: {
        ...currentFilters,
        limit: PaginationLimit,
        page: params?.page ?? currentPage,
        cempre: currentFilters.empresa,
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
    postControlEmisionCertificados.reset();
  };

  const handleConfirmClickDelete = () => {
    if (isDeleted) {
      deleteControlEmisionCertificados.reset();
      setIsOpenModalConfirmDelete(false);
      getControlEmisionCertificados.execute({
        params: {
          ...currentFilters,
          limit: PaginationLimit,
          page: currentPage,
          sort,
          cempre: currentFilters.empresa,
        },
      });
    } else {
      deleteControlEmisionCertificados.execute({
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
          head: "Año",
          key: "year",
          sort: true,
          width: "12%",
        },
        {
          head: "Empresa",
          key: "empresa",
          width: "29%",
        },
        {
          head: "Fecha Liberación Certificado Tributario",
          key: "fecha_cert_trib",
          width: "22%",
          sort: true,
          render: (value: any) => {
            return (
              <div className="w-full text-center">{value.fecha_cert_trib}</div>
            );
          },
        },
        {
          head: "Fecha Liberación Certificado Inversion",
          key: "fecha_cert_inv",
          render: (value: any) => {
            return (
              <div className="w-full text-center">{value.fecha_cert_inv}</div>
            );
          },
          width: "22%",
          sort: true,
        },
        {
          head: "opciones",
          key: "options",
          width: "15%",
        },
      ],
      rows: getControlEmisionCertificados?.data?.data?.map((item: any) => ({
        empresa: item?.nombre,
        fecha_cert_inv: item?.fecha_cert_inv
          ? dayjs(item?.fecha_cert_inv).format("DD/MM/YYYY")
          : "-",
        fecha_cert_trib: item?.fecha_cert_trib
          ? dayjs(item?.fecha_cert_trib).format("DD/MM/YYYY")
          : "-",
        year: item?.year,
        options: (
          <div className="flex gap-2 items-center justify-around">
            <Button
              classes="w-[24px] h-[24px] !p-0 cursor-pointer"
              href={`/dashboard/mantenedor/editando-control-liberacion-certificados?id=${item?.id}`}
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
  }, [getControlEmisionCertificados.data]);

  useEffect(() => {
    if (isMounted) {
      setLoadingSkeleton(false);
    } else {
      setIsMounted(true);
    }
  }, [isMounted]);

  useEffect(() => {
    if (
      postControlEmisionCertificados.success &&
      postControlEmisionCertificados.isConsulted
    ) {
      setIsOpenModalChangeSuccess(true);
    }
  }, [
    postControlEmisionCertificados.success &&
      postControlEmisionCertificados.isConsulted,
  ]);

  const resetView = () => {
    form.reset({
      year: "",
      empresa: "",
      fecha_cert_inv: "",
      fecha_cert_trib: "",
    });
    setFileName("");
    setCurrentPage(1);
    postControlEmisionCertificados.reset();
    getControlEmisionCertificados.execute({
      params: {
        ...currentFilters,
        limit: PaginationLimit,
        page: currentPage,
        sort,
        cempre: currentFilters.empresa,
      },
    });
    postUploadMassiveControlEmisionCertificados.reset();
    setHasErrorsUploadFile(false);
    setIsOpenModalConfirmDelete(false);
    setIsOpenModalChangeSuccess(false);
  };
  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Control Liberación Certificados
      </h1>
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-2xl  font-bold text-[#134A80] mt-[33px]">
        Nuevo Control Liberación Certificados
      </h1>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-[24px] mt-[16px] grid grid-cols-1 md:grid-cols-10">
          <SimpleInput
            classes="md:col-span-2"
            title="Año"
            type="number"
            placeholder="Año"
            autoComplete="off"
            hasError={form.formState.errors.year}
            {...form.register("year", {
              min: 0,
              onChange: (e) => {
                const value = e.target.value;
                if (value.length > 4) {
                  e.target.value = value.slice(0, 4);
                }
                if (value < 0) {
                  e.target.value = "";
                }
              },
              // El año no debe ser mayor al actual
              validate: (value) => {
                const currentYear = new Date().getFullYear();
                return (
                  value <= currentYear || "El año no debe ser mayor al actual"
                );
              },
            })}
          />
          <SimpleSelect
            options={getCompanies?.data
              ?.map((item: any) => ({
                cod: item?.cempre,
                val: item?.nombre,
              }))
              .filter((item: any) => item?.cod !== "0")}
            title="Empresa"
            defaultValue="Seleccionar empresa"
            floatError
            classes="md:col-span-4"
            hasError={form.formState.errors.empresa}
            {...form.register("empresa")}
          />

          <SimpleDatePicker
            classes="md:col-span-2"
            defaultValue="dd/mm/aaaa"
            title="Fecha Liberación Certificado Tributario"
            value={fecha_cert_trib}
            hasError={form.formState.errors.fecha_cert_trib}
            maxDate={new Date(`31/12/${year}`)}
            floatError
            onSelect={(date) => form.setValue("fecha_cert_trib", date)}
            {...form.register("fecha_cert_trib")}
          />
          <SimpleDatePicker
            classes="md:col-span-2"
            defaultValue="dd/mm/aaaa"
            title="Fecha Liberación Certificado Inversión"
            value={fecha_cert_inv}
            maxDate={new Date(`31/12/${year}`)}
            floatError
            hasError={form.formState.errors.fecha_cert_inv}
            onSelect={(date) => form.setValue("fecha_cert_inv", date)}
            {...form.register("fecha_cert_inv")}
          />
          <div className="w-full  min-w-[116px]">
            <Button
              type="button"
              onClick={handleClickCancel}
              rounded="xl"
              border
              disabled={postControlEmisionCertificados.loading}
              classes="w-full min-w-[116px] h-[52px] border-[#1A56DB] cursor-pointer"
            >
              <div className="flex gap-2 text-[#1A56DB]">
                <p className="font-bold">Cancelar</p>
              </div>
            </Button>
          </div>

          {loadingSkeleton ? (
            <div className="w-full  min-w-[116px] h-[52px]">
              <Skeleton width="100%" height={52} borderRadius={8} />
            </div>
          ) : (
            <Button
              type="submit"
              rounded="xl"
              border
              isLoading={postControlEmisionCertificados.loading}
              classes="w-full   min-w-[116px] border-s-primary  h-[52px] bg-s-primary cursor-pointer"
            >
              <div className="flex gap-2 text-white">
                <p className="font-bold">Guardar</p>
              </div>
            </Button>
          )}
        </div>
        <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-2xl  font-bold text-[#134A80] mt-[33px]">
          Carga masiva
        </h1>
        <div className="mt-[40px] flex flex-col md:flex-row items-center gap-4">
          {loadingSkeleton ? (
            <div className={`h-[52px] w-full md:w-[80%] mb-[4px]`}>
              <Skeleton width="100%" height={52} borderRadius={8} />
            </div>
          ) : (
            <InputFile
              classes="w-full md:w-[80%]"
              hasError={form.formState.errors.file}
              label="Importar documento"
              floatError
              fileName={fileName}
              onChangeFile={handleFileChange}
            />
          )}

          {loadingSkeleton ? (
            <div className="w-full md:w-[20%] min-w-[116px] h-[52px]">
              <Skeleton width="100%" height={52} borderRadius={8} />
            </div>
          ) : (
            <Button
              type="button"
              rounded="xl"
              onClick={onClickUploadMassive}
              border
              isLoading={postUploadMassiveControlEmisionCertificados.loading}
              classes="w-full md:w-[20%]  min-w-[116px] border-s-primary  h-[52px] bg-s-primary cursor-pointer"
            >
              <div className="flex gap-2 text-white">
                <p className="font-bold">Cargar</p>
              </div>
            </Button>
          )}
        </div>
        {hasErrorsUploadFile && (
          <InfoBox
            className="mt-[32px]"
            type="error"
            message={
              postUploadMassiveControlEmisionCertificados?.data?.errors
                ?.length ? (
                <div>
                  <ul className="list-disc ml-4">
                    {postUploadMassiveControlEmisionCertificados?.data?.errors?.map(
                      (error: any, idx: number) => (
                        <li key={idx}>
                          <span className="font-bold">Fila #{error.row}: </span>
                          {error.error}
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              ) : (
                (postUploadMassiveControlEmisionCertificados?.errorData as any)?.message || "Ocurrió un error inesperado al procesar el archivo"
              )
            }
            title="Error en la carga masiva"
          />
        )}
        <div className="w-full flex flex-col gap-4 mt-[40px] md:mt-[40px]">
          <div className="text-[#6B7280] text-sm">
            Presiona el siguiente botón para descargar la plantilla en Excel que
            te permitirá importar los datos al sistema, en el formato requerido
          </div>
          <Button
            target="_blank"
            type="button"
            rounded="xl"
            href="https://directus-stage.nectia-sercor.click/assets/cdf3135b-fedc-4823-93fb-be889116361e"
            border
            classes="h-[52px] border-[#1A56DB] w-full md:max-w-[262px] "
          >
            <div className="flex gap-2 text-[#1A56DB]">
              <p className="font-bold">{"Descargar plantilla Excel"}</p>

              <IconDownload size={24} />
            </div>
          </Button>
        </div>
      </form>
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-2xl  font-bold text-[#134A80] mt-[52px]">
        Control Liberación Certificados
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
          hasError={formTable.formState.errors.empresa}
          options={getCompanies?.data?.map((item: any) => ({
            cod: item?.cempre === "0" ? "" : item?.cempre,
            val: item?.nombre,
          }))}
          {...formTable.register("empresa")}
        />

        <SimpleInput
          classes="md:w-[30%]"
          title="Año"
          type="number"
          placeholder="Año"
          autoComplete="off"
          hasError={formTable.formState.errors.year}
          floatHint
          {...formTable.register("year", {
            min: 0,
            onChange: (e) => {
              const value = e.target.value;
              if (value.length > 4) {
                e.target.value = value.slice(0, 4);
              }
              if (value < 0) {
                e.target.value = "";
              }
            },
            // El año no debe ser mayor al actual
            validate: (value) => {
              const currentYear = new Date().getFullYear();
              return (
                value <= currentYear || "El año no debe ser mayor al actual"
              );
            },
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
      {getControlEmisionCertificados.isConsulted && (
        <BasicTable
          classes="mt-[40px]"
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
      {getControlEmisionCertificados?.loading && (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}
      {!!dataTable?.rows?.length && (
        <Pagination
          pages={getControlEmisionCertificados.data?.pagination?.totalPages}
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
        isLoading={deleteControlEmisionCertificados.loading}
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
