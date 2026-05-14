import { Link, useLocation } from "@remix-run/react";
import { IconChevronLeft, IconClock } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useGetRequestChangesById } from "~/api/Users.api";

import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import { InfoBox } from "~/UI/molecules";
import { onChangeRutFormat } from "~/utils";
import dayjsUtc from "dayjs/plugin/utc";
dayjs.extend(dayjsUtc);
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
  name: string;
};

const Inputs: {
  title: string;
  name: keyof FormFields;
  hint?: string;
  disabled?: boolean;
  email?: boolean;
  required?: boolean;
  maxLength?: number;
  regex?: RegExp;
  errorMessage?: string;
}[] = [
  {
    title: "Nombre",
    name: "name",
    hint: "*Este campo no se puede modificar",
    disabled: true,
  },
  {
    title: "RUT",
    name: "rut",
    hint: "*Este campo no se puede modificar",
    disabled: true,
  },
  {
    title: "Fecha de Nacimiento",
    name: "nacimiento",
    placeholder: "dd/mm/aaaa",
  },

  {
    title: "Domicilio",
    name: "domicilio",
    regex: /^[a-zA-Z0-9\s\-#áéíóúÁÉÍÓÚñÑ]*$/,
    hint: "",
  },
  {
    title: "Comuna",
    name: "comuna",
    hint: "",
    regex: /^[a-zA-Z0-9\s\-#áéíóúÁÉÍÓÚñÑ]*$/,
  },
  {
    title: "Ciudad",
    name: "ciudad",
    regex: /^[a-zA-Z\s]*$/,
    hint: "",
  },
  {
    title: "Email",
    name: "email",
    email: true,
    regex: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    errorMessage: "El email ingresado no es válido",
    hint: "",
  },
  {
    title: "Teléfono fijo",
    name: "telefono",
    hint: "",
  },
  {
    title: "Celular",
    name: "celular",
    maxLength: 9,
    hint: "",
  },
];

const InputsApoderado: {
  title: string;
  name: keyof FormFields;
  hint?: string;
  disabled?: boolean;
  email?: boolean;
  required?: boolean;
  maxLength?: number;
  regex?: RegExp;
  errorMessage?: string;
}[] = [
  {
    title: "Email",
    name: "email",
    email: true,
    regex: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    errorMessage: "El email ingresado no es válido",
    hint: "",
  },
  {
    title: "Teléfono",
    name: "telefono",
    hint: "",
  },
  {
    title: "Domicilio",
    name: "domicilio",
    regex: /^[a-zA-Z0-9\s\-#áéíóúÁÉÍÓÚñÑ,.]*$/,
    hint: "",
  },
];

export default function App() {
  const getRequestChangeById = useGetRequestChangesById();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const id = params.get("id") || "";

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

  useEffect(() => {
    if (id) {
      getRequestChangeById.execute({
        params: { id },
      });
    }
  }, [id]);

  useEffect(() => {
    if (getRequestChangeById.data?.requests?.length) {
      const rootData = getRequestChangeById.data;
      const requests = getRequestChangeById.data.requests;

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

      allKeys.forEach((key: string) => {
        const hadAnyChange = requests.some((req: any) => {
          let reqValue = req[key];
          let rootValue = (rootData as any)[key];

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
          (latestRequest as any)[key] ?? (rootData as any)[key] ?? "";

        if (key === "email") {
          latestValue = String(latestValue).replace(/\+[^@]+/, "");
        }

        if (hadAnyChange) {
          fieldWithChange[key] = {
            value: String(latestValue),
            originalValue: String((rootData as any)[key] ?? ""),
            hasChange: true,
          };
        }
      });

      setFieldsWithPendingChanges(fieldWithChange);
    }
  }, [getRequestChangeById.data]);

  const isAccionista = getRequestChangeById.data?.role === "Accionistas";
  const currentSearchParamsWithoutId = useMemo(() => {
    const currentParams = new URLSearchParams(location.search);
    currentParams.delete("id");
    return currentParams.toString();
  }, [location.search]);

  return (
    <div className="py-[50px] px-[20px]  lg:p-14 flex flex-col">
      <h1 className="flex items-center text-center lg:text-left text-2xl lg:text-3xl font-bold text-[#134A80]">
        <Link
          to={`/dashboard/mantenedor/solicitud-modif-ficha-accionista?${currentSearchParamsWithoutId}`}
        >
          <div
            className="w-[24px] h-[24px] bg-[#134A80] flex items-center justify-center mr-[8px] rounded-md cursor-pointer"
            title="Volver"
          >
            <IconChevronLeft className="text-white" />
          </div>
        </Link>
        Visualizando solicitud de modificación de datos
      </h1>

      <div className="flex gap-4 mt-4">
        <span className="bg-[#E1EFFE] p-2 rounded-md text-sm">
          Solicitud N°: {id}
        </span>
        <span className="bg-[#E5EDFF] p-2 rounded-md text-sm text-[#42389D] font-[500]">
          Tipo de Usuario: {isAccionista ? "Accionista" : "Apoderado"}
        </span>
      </div>
      <InfoBox
        title="Campos destacados en azul"
        type="info"
        message="El color azul en los campos indica cuales son los campos que el usuario solicitó modificar."
        className="mt-4"
      />
      {!getRequestChangeById.loading &&
        (isAccionista ? (
          <div className="grid lg:grid-cols-2 xl:grid-cols-3 grid-cols-1 gap-4 gap-y-[24px] mt-10">
            {Inputs.map((item, index) => {
              const hasFieldsWithPendingChanges =
                fieldsWithPendingChanges[item.name]?.hasChange;

              let inputClass = "";
              if (hasFieldsWithPendingChanges) {
                inputClass = "!border-[#1A56DB]";
              }

              const isRut = item.name === "rut";
              let currentValue =
                fieldsWithPendingChanges[item.name]?.value ||
                getRequestChangeById?.data?.[item.name] ||
                "";

              if (item.email) {
                currentValue = String(currentValue).replace(/\+[^@]+/, "");
              }

              const rutFormatted = isRut
                ? onChangeRutFormat(currentValue, 12)
                : currentValue;
              return (
                <SimpleInput
                  isLoading={getRequestChangeById.loading}
                  inputClass={inputClass}
                  classes="w-[100%]"
                  type={item.email ? "email" : "text"}
                  title={item.title}
                  placeholder={item.placeholder}
                  value={isRut ? rutFormatted : currentValue}
                  disabled
                  key={`input-${index + 1}-${item.name}`}
                />
              );
            })}
          </div>
        ) : (
          <form className="flex flex-col">
            <div className="flex flex-col gap-4 mt-8">
              <h1 className="text-center lg:text-left text-xl lg:text-2xl font-bold text-[#134A80]">
                Accionista
              </h1>
              <div className="grid lg:grid-cols-2 xl:grid-cols-3 grid-cols-1 gap-4 gap-y-[24px]">
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Nombre</span>
                  <span className="text-lg text-[#9CA3AF]">
                    {getRequestChangeById?.data?.accionista?.name}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">RUT</span>
                  <span className="text-lg text-[#9CA3AF]">
                    {" "}
                    {onChangeRutFormat(getRequestChangeById?.data?.rut2, 12)}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Domicilio</span>
                  <span className="text-lg text-[#9CA3AF]">
                    {getRequestChangeById?.data?.accionista?.domicilio ?? "-"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Comuna</span>
                  <span className="text-lg text-[#9CA3AF]">
                    {getRequestChangeById?.data?.accionista?.comuna || "-"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Ciudad</span>
                  <span className="text-lg text-[#9CA3AF]">
                    {getRequestChangeById?.data?.accionista?.ciudad ?? "-"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Email</span>
                  <span className="text-lg text-[#9CA3AF]">
                    {getRequestChangeById?.data?.accionista?.email || "-"}
                  </span>
                </div>
              </div>
              <h1 className="text-center lg:text-left text-xl lg:text-2xl font-bold text-[#134A80] mt-[34px]">
                Apoderado
              </h1>
              <div className="grid lg:grid-cols-2 xl:grid-cols-3 grid-cols-1 gap-4 gap-y-[24px]">
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Nombre completo</span>
                  <span className="text-lg text-[#9CA3AF]">
                    {getRequestChangeById?.data?.name}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">RUT</span>
                  <span className="text-lg text-[#9CA3AF]">
                    {onChangeRutFormat(getRequestChangeById?.data?.rut, 12)}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Fecha Solicitud</span>
                  <span className="text-lg text-[#9CA3AF]">
                    {dayjs
                      .utc(getRequestChangeById?.data?.createdAt)
                      .format("DD-MM-YYYY")}
                  </span>
                </div>
                {InputsApoderado.map((item, index) => {
                  const hasFieldsWithPendingChanges =
                    fieldsWithPendingChanges[item.name]?.hasChange;

                  let inputClass = "";
                  if (hasFieldsWithPendingChanges) {
                    inputClass = "!border-[#1A56DB]";
                  }

                  const currentValue =
                    fieldsWithPendingChanges[item.name]?.value ||
                    getRequestChangeById?.data?.[item.name] ||
                    "";

                  const emailFormatted = item.email
                    ? String(currentValue).replace(/\+[^@]+/, "")
                    : currentValue;

                  return (
                    <SimpleInput
                      isLoading={getRequestChangeById.loading}
                      inputClass={inputClass}
                      classes="w-[100%]"
                      type={item.email ? "email" : "text"}
                      title={item.title}
                      placeholder={item.placeholder}
                      disabled
                      key={`input-${index + 1}-${item.name}`}
                      value={emailFormatted}
                    />
                  );
                })}
              </div>
            </div>
          </form>
        ))}
    </div>
  );
}
