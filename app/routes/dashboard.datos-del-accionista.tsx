import { IconCircleX, IconClock } from "@tabler/icons-react";
import dayjs from "dayjs";
import { ChangeEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useGetUserDataDetails,
  useGetShareHolderRequestChanges,
  useShareHolderRequestChange,
} from "~/api";
import Button from "~/UI/atoms/Button/Button";
import SimpleDatePicker from "~/UI/atoms/DatePicker/DatePicket";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { onChangeRutFormat } from "~/utils";

const Inputs: {
  title: string;
  name: keyof FormFields;
  placeholder: string;
  hint?: string;
  disabled?: boolean;
  email?: boolean;
  required?: boolean;
  qngth?: number;
  regex?: RegExp;
  errorMessage?: string;
  type?: "DatePicker";
  maxLength?: number;
}[] = [
  {
    title: "Nombre",
    name: "nombre",
    placeholder: "",
    hint: "*Este campo no se puede modificar",
    disabled: true,
  },
  {
    title: "RUT",
    name: "rut",
    placeholder: "",
    hint: "*Este campo no se puede modificar",
    disabled: true,
  },
  {
    title: "Fecha de Nacimiento",
    name: "nacimiento",
    placeholder: "dd/mm/aaaa",
    type: "DatePicker",
  },

  {
    title: "Domicilio",
    name: "domicilio",
    placeholder: "",
    regex: /^[a-zA-Z0-9\s\-#áéíóúÁÉÍÓÚñÑ]*$/,
    hint: "",
    maxLength: 50,
  },
  {
    title: "Comuna",
    name: "comuna",
    placeholder: "",
    hint: "",
    regex: /^[a-zA-Z0-9\s\-#áéíóúÁÉÍÓÚñÑ]*$/,
    maxLength: 50,
  },
  {
    title: "Ciudad",
    name: "ciudad",
    placeholder: "",
    regex: /^[a-zA-Z\s]*$/,
    hint: "",
    maxLength: 50,
  },
  {
    title: "Email",
    name: "email",
    placeholder: "",
    email: true,
    regex: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    errorMessage: "El email ingresado no es válido",
    hint: "",
    maxLength: 50,
  },
  {
    title: "Teléfono fijo",
    name: "telefono",
    placeholder: "",
    hint: "",
  },
  {
    title: "Celular",
    name: "celular",
    placeholder: "",
    hint: "",
  },
];

type FormFields = {
  nombre: string;
  rut: string;
  nacimiento: string;
  domicilio: string;
  comuna: string;
  ciudad: string;
  email: string;
  telefono: string;
  celular: string;
};

export default function App() {
  const [enableForm, setEnableForm] = useState(false);
  const [isOpenSuccessModal, setIsOpenSuccessModal] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [fieldsWithPendingChanges, setFieldsWithPendingChanges] = useState<
    Record<
      string,
      {
        value: string;
        originalValue: string;
        hasChange: boolean;
      }
    >
  >({});
  const GetShareholderDetails = useGetUserDataDetails();
  const GetShareHolderRequestChanges = useGetShareHolderRequestChanges();
  const ShareHolderRequestChange = useShareHolderRequestChange();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
    setValue,
    watch,
  } = useForm<FormFields>({
    mode: "onChange",
  });

  const onSubmit = () => {
    setIsOpenSuccessModal(true);
  };

  const formatDate = (date: string) => {
    const newDate = date.replace(/\D/g, ""); // Eliminar caracteres no numéricos

    if (!/^\d+$/.test(newDate)) {
      return ""; // Retornar vacío si no contiene solo números
    }

    const day = newDate.slice(0, 2);
    const month = newDate.slice(2, 4);
    const year = newDate.slice(4, 8);

    if (newDate.length > 2 && newDate.length <= 4) {
      if (Number(day) > 31) {
        return `31/${month}`;
      }

      if (Number(month) > 12) {
        return `${day}/12`;
      }

      return `${day}/${month}`;
    }

    if (newDate.length > 4 && newDate.length <= 8) {
      return `${day}/${month}/${year}`;
    }

    return date.slice(0, 10);
  };

  const formatCellphone = (
    e: ChangeEvent<HTMLInputElement>,
    maxLength: number,
  ) => {
    let input = e.target.value?.replace(/\D/g, "");
    const isBackspace =
      (e.nativeEvent as InputEvent).inputType === "deleteContentBackward";

    if (isBackspace && input.length < 3) {
      input = input.slice(0, input.length - 1);
    }

    let newValue = "";

    if (input.length > 0) {
      newValue = `(+${input.slice(0, 1)})`;

      if (input.length > 1) {
        newValue = `(+${input.slice(0, 2)})`;
      }
      if (input.length > 2) {
        newValue += ` ${input[2]}`;
      }

      if (input.length > 3) {
        newValue += ` ${input.slice(3, 7)}`;
      }

      if (input.length > 7) {
        newValue += ` ${input.slice(7, maxLength)}`;
      }
    }

    return newValue;
  };

  const onClickSuccessModal = () => {
    if (isConfirmed) {
      setIsOpenSuccessModal(false);
      setIsConfirmed(false);
      setEnableForm(false);
      ShareHolderRequestChange.reset();
      GetShareHolderRequestChanges.execute({});

      reset();
    } else if (ShareHolderRequestChange.error) {
      setIsOpenSuccessModal(false);
      ShareHolderRequestChange.reset();
    } else {
      const formValues: Record<string, string> = getValues();

      const formFields = [
        "nacimiento",
        "domicilio",
        "comuna",
        "ciudad",
        "email",
        "telefono",
        "celular",
      ];

      const payload = formFields.reduce<Record<string, string>>(
        (accumulator, field) => {
          const fieldValue = formValues[field];
          const pendingFieldValue = fieldsWithPendingChanges[field]?.value;

          accumulator[field] =
            fieldValue !== pendingFieldValue ? fieldValue : pendingFieldValue;

          return accumulator;
        },
        {},
      );

      const dateFormated = payload.nacimiento
        ? dayjs(payload.nacimiento).format("YYYY/MM/DD")
        : undefined;

      ShareHolderRequestChange.execute({
        data: {
          ...payload,
          nacimiento: dateFormated,
        },
      });
    }
  };

  useEffect(() => {
    GetShareholderDetails.execute({});
    GetShareHolderRequestChanges.execute({});
  }, []);

  useEffect(() => {
    if (GetShareholderDetails.data) {
      reset({
        ...GetShareholderDetails.data,
        rut: onChangeRutFormat(GetShareholderDetails.data.rut, 12),
      });
    }
  }, [GetShareholderDetails.data]);

  useEffect(() => {
    if (ShareHolderRequestChange.success) {
      setIsConfirmed(true);
    }
    if (ShareHolderRequestChange.error) {
      setIsConfirmed(false);
    }
  }, [ShareHolderRequestChange.success]);

  useEffect(() => {
    if (ShareHolderRequestChange.error) {
      setIsConfirmed(false);
    }
  }, [ShareHolderRequestChange.error]);

  useEffect(() => {
    if (GetShareHolderRequestChanges.data?.length) {
      const rootData = GetShareholderDetails.data;
      const requests = GetShareHolderRequestChanges.data;
      const allKeys: string[] = Array.from(
        new Set(requests.flatMap((req: any) => Object.keys(req))),
      );

      const fieldWithChange: Record<
        string,
        {
          value: string;
          originalValue: string;
          hasChange: boolean;
        }
      > = {};

      allKeys.forEach((key) => {
        const hadAnyChange = requests.some((req: any) => {
          let reqValue = req[key];
          let rootValue = (rootData as any)?.[key];

          if (key === "email") {
            reqValue = String(reqValue ?? "").replace(/\+[^@]+/, "");
            rootValue = String(rootValue ?? "").replace(/\+[^@]+/, "");
          }

          return (
            reqValue !== undefined &&
            reqValue !== null &&
            String(reqValue).trim() !== String(rootValue ?? "").trim()
          );
        });

        const latestRequest = requests[requests.length - 1];
        let latestValue =
          (latestRequest as any)[key] ?? (rootData as any)?.[key] ?? "";

        if (key === "email") {
          latestValue = String(latestValue).replace(/\+[^@]+/, "");
        }

        if (hadAnyChange) {
          fieldWithChange[key] = {
            value: String(latestValue),
            originalValue: String((rootData as any)?.[key] ?? ""),
            hasChange: true,
          };
        }
      });

      reset({
        ...getValues(),
        domicilio:
          fieldWithChange.domicilio?.value ||
          GetShareholderDetails.data?.domicilio,
        comuna:
          fieldWithChange.comuna?.value || GetShareholderDetails.data?.comuna,
        ciudad:
          fieldWithChange.ciudad?.value || GetShareholderDetails.data?.ciudad,
        email:
          fieldWithChange.email?.value || GetShareholderDetails.data?.email,
        telefono:
          fieldWithChange.telefono?.value ||
          GetShareholderDetails.data?.telefono,
        celular:
          fieldWithChange.celular?.value || GetShareholderDetails.data?.celular,
        nacimiento:
          fieldWithChange.nacimiento?.value ||
          GetShareholderDetails.data?.nacimiento,
      });
      setFieldsWithPendingChanges(fieldWithChange);
    }
  }, [GetShareHolderRequestChanges.data]);

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="py-[50px] px-[20px]  lg:p-14 flex flex-col"
      >
        <h1 className="text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
          {enableForm
            ? "Proceso de solicitud de actualización de datos"
            : " Datos del accionista"}
        </h1>
        <div className="flex flex-col gap-4 mt-8">
          <div className="grid lg:grid-cols-2 xl:grid-cols-3 grid-cols-1 gap-4 gap-y-[24px]">
            {Inputs.map((item, index) => {
              const hasHistoricalChange =
                fieldsWithPendingChanges[item.name]?.hasChange;

              let inputClass = "";
              if (!item.disabled && enableForm) {
                inputClass = "!border-[#1A56DB]";
              } else if (hasHistoricalChange) {
                inputClass = "!border-[#ec942c]";
              }

              const showHistoryIndicator = hasHistoricalChange && !enableForm;

              if (item.type === "DatePicker") {
                return (
                  <SimpleDatePicker
                    key={`input-${index + 1}-${item.name}`}
                    isLoading={GetShareholderDetails.loading}
                    title={item.title}
                    defaultValue="dd/mm/aaaa"
                    disabled={item.disabled || !enableForm}
                    endIcon={
                      showHistoryIndicator && (
                        <IconClock size={18} color="#ec942c" />
                      )
                    }
                    inputClass={inputClass}
                    hint={
                      showHistoryIndicator ? (
                        <div className="text-[#ec942c]">
                          Solicitud de cambio pendiente de aprobación
                        </div>
                      ) : (
                        item.hint
                      )
                    }
                    classes="w-[100%]"
                    value={watch("nacimiento")}
                    onSelect={(date) => {
                      setValue("nacimiento", date);
                    }}
                    {...register(item.name, {
                      required: item.required
                        ? "Este campo es requerido"
                        : false,

                      pattern: item.regex
                        ? {
                            value: item.regex,
                            message:
                              item.errorMessage ??
                              "El formato ingresado no es válido",
                          }
                        : undefined,
                    })}
                  />
                );
              }

              let currentValue =
                watch(item.name) ??
                fieldsWithPendingChanges[item.name]?.value ??
                GetShareholderDetails?.data?.[item.name] ??
                "";

              if (item.email) {
                currentValue = String(currentValue).replace(/\+[^@]+/, "");
              }

              return (
                <SimpleInput
                  isLoading={GetShareholderDetails.loading}
                  endIcon={
                    showHistoryIndicator && (
                      <IconClock size={18} color="#ec942c" />
                    )
                  }
                  inputClass={inputClass}
                  classes="w-[100%]"
                  type={item.email ? "email" : "text"}
                  title={item.title}
                  hasError={errors[item.name]}
                  placeholder={item.placeholder}
                  value={currentValue}
                  disabled={item.disabled || !enableForm}
                  hint={
                    showHistoryIndicator ? (
                      <p className="text-[#ec942c]">
                        Solicitud de cambio pendiente de aprobación
                      </p>
                    ) : (
                      item.hint
                    )
                  }
                  key={`input-${index + 1}-${item.name}`}
                  {...register(item.name, {
                    required: item.required ? "Este campo es requerido" : false,
                    pattern: item.regex
                      ? {
                          value: item.regex,
                          message:
                            item.errorMessage ??
                            "El formato ingresado no es válido",
                        }
                      : undefined,

                    maxLength: item.maxLength,
                    onChange: (e) => {
                      if (item.maxLength) {
                        e.target.value = e.target.value.slice(
                          0,
                          item.maxLength,
                        );
                      }

                      if (item.name === "nacimiento") {
                        e.target.value = formatDate(e.target.value);
                      }

                      if (item.name === "telefono") {
                        e.target.value = formatCellphone(e, 11);
                      }

                      if (item.name === "celular") {
                        e.target.value = formatCellphone(e, 11);
                      }
                    },
                  })}
                />
              );
            })}
          </div>
        </div>
        <div className="w-[100%] flex justify-start mt-8">
          <p className="text-[#374151] font-[400] text-sm">
            Si desea actualizar sus datos debe enviar una solicitud a{" "}
            <a
              className="text-[#134A80] font-bold hover:underline"
              href="mailto:acciones@sercor.cl"
            >
              acciones@sercor.cl
            </a>
          </p>
        </div>
        <div className="w-[100%] flex justify-start mt-8">
          <Button
            skeleton={GetShareholderDetails.loading}
            type={enableForm ? "submit" : "button"}
            disabled={GetShareholderDetails.loading}
            rounded="xl"
            border
            onClick={() => setEnableForm(true)}
            classes="h-[52px] w-full lg:w-max w-full border-[#134A80] cursor-pointer px-[27px]"
          >
            <p className="text-base text-[#134A80] font-bold">
              {enableForm
                ? "Enviar solicitud de edición de datos"
                : "Solicitud de edición de datos"}
            </p>
          </Button>
        </div>
      </form>
      <div
        className={`${
          isOpenSuccessModal
            ? "fixed top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.5)] z-101 py-8"
            : "hidden"
        } flex justify-center items-center`}
      >
        <div className="bg-white rounded-2xl p-6 lg:w-[384px] w-full relative">
          {!isConfirmed && (
            <IconCircleX
              className="text-t-primary absolute right-[12px] top-[12px] cursor-pointer"
              size={24}
              onClick={() => setIsOpenSuccessModal(false)}
            />
          )}
          <h1 className="text-t-primary text-2xl text-center font-bold">
            {(() => {
              if (isConfirmed) {
                return "¡Solicitud enviada con éxito!";
              } else if (ShareHolderRequestChange.error) {
                return "Se ha producido un error al enviar la solicitud";
              } else {
                return "Solicitud de edición de datos";
              }
            })()}
          </h1>
          {!isConfirmed && !ShareHolderRequestChange.error && (
            <p className="text-base text-t-secondary text-center mt-[8px]">
              ¿Está seguro que desea enviar una solicitud para cambiar sus
              datos?
            </p>
          )}
          <Button
            type="button"
            rounded="xl"
            disabled={ShareHolderRequestChange.loading}
            border
            onClick={onClickSuccessModal}
            classes="h-[48px] w-max border-s-primary cursor-pointer px-[27px] m-auto mt-4"
          >
            {!ShareHolderRequestChange.loading ? (
              <p className="text-base text-s-primary font-bold">
                {isConfirmed ? "Aceptar" : "Continuar"}
              </p>
            ) : (
              <div className="loader-spinner"></div>
            )}
          </Button>
        </div>
      </div>
    </>
  );
}
