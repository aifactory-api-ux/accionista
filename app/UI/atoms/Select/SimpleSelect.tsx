import { IconChevronDown } from "@tabler/icons-react";
import dayjs from "dayjs";
import { forwardRef, useEffect, useRef, useState } from "react";
import DatePicker from "react-datepicker";
import Skeleton from "react-loading-skeleton";
import "./SimpleSelect.styles.css";
interface Props {
  title: string;
  name?: string;
  defaultValue: string;
  options: { cod: string | number; val: string; disabled?: boolean }[];
  classes?: string;
  floatError?: boolean;
  onSelect?: (
    option: string | number,
    obj?: { cod: string | number; val: string; disabled?: boolean }
  ) => void;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLSelectElement>) => void;
  hasError?: {
    message?: string;
    type?: string;
  };
  disabled?: boolean;
  isLoading?: boolean;
  datepicker?: boolean;
  value?: string | Date | null;
  readonly?: boolean;
  inputClass?: string;
}

const defaultOptions = [
  {
    cod: "0",
    val: "No hay opciones",
    disabled: false,
  },
];

const SimpleSelect = forwardRef<HTMLSelectElement, Props>(
  (
    {
      title,
      name,
      defaultValue,
      options,
      classes,
      onSelect,
      hasError,
      onChange,
      onBlur,
      floatError,
      disabled,
      isLoading = false,
      datepicker = false,
      value,
      readonly,
      inputClass,
    },
    ref
  ) => {
    const [loadingSkeleton, setLoadingSkeleton] = useState(true);
    const [isMounted, setIsMounted] = useState(false);
    const errorClass = hasError
      ? "border-bor-error bg-bg-error text-t-error"
      : "border-stroke";

    const [hasValue, setHasValue] = useState(!!value);

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const option = options[e.target.selectedIndex - 1];
      const isZero = e.target.value === "0";
      if (!isZero) {
        setHasValue(true);
        if (onChange) {
          onChange(e);
        }
        if (onSelect) {
          onSelect(e.target.value, option);
        }
      } else {
        e.target.value = "";
      }
    };

    const handleChangeDate = (date: Date | null) => {
      if (date) {
        const formattedDate = date.toISOString().split("T")[0];
        if (onSelect) {
          onSelect(formattedDate);
          onChange?.({
            target: { value: formattedDate, name: name || "" },
          } as React.ChangeEvent<HTMLSelectElement>);
        }
      }
    };

    useEffect(() => {
      if (isMounted) {
        setLoadingSkeleton(isLoading);
      } else {
        setIsMounted(true);
      }
    }, [isMounted, isLoading]);

    useEffect(() => {
      setHasValue(!!value);
    }, [value]);

    if (datepicker) {
      return (
        <div className={`${classes} relative `}>
          {/* biome-ignore lint/a11y/noLabelWithoutControl: <explanation> */}
          <label className="mb-[10px] block text-sm  font-medium text-[#111928]">
            {title}
          </label>
          <DatePicker
            yearItemNumber={10}
            locale="es"
            value={value ? dayjs(value).format("YYYY") : defaultValue}
            selected={value ? new Date(value) : null}
            onChange={handleChangeDate}
            className={`${
              value ? "" : "select-placeholder"
            } relative cursor-pointer text-base h-[52px] z-20 w-full appearance-none rounded-lg border border-stroke border-[#D1D5DB] bg-white py-[10px] px-5 pr-[28px] text-[#111928] outline-hidden transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-gray-2 ${errorClass}`}
          />
        </div>
      );
    }

    if (loadingSkeleton) {
      return (
        <div className={`${classes} w-full`}>
          <Skeleton width={100} height={18} borderRadius={8} />
          <Skeleton width="100%" height={52} borderRadius={8} />
        </div>
      );
    }

    return (
      <div className={`${classes} relative`}>
        {/* biome-ignore lint/a11y/noLabelWithoutControl: <explanation> */}
        <label className="mb-[10px] block text-sm  font-medium text-[#111928]">
          {title}
        </label>
        <div className="relative z-10">
          <select
            ref={ref}
            name={name}
            onBlur={onBlur}
            onChange={handleChange}
            defaultValue={!hasValue ? defaultValue : undefined}
            disabled={disabled || isLoading}
            className={`${hasValue ? "" : "select-placeholder"} ${
              disabled ? "cursor-not-allowed opacity-50" : ""
            }   ${inputClass} relative  text-base h-[52px] z-20 w-full appearance-none rounded-lg border border-stroke border-[#D1D5DB] bg-white py-[10px] px-5 pr-[28px]  outline-hidden transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-gray-2 ${errorClass}`}
          >
            <option value="" hidden>
              {defaultValue}
            </option>
            {(options?.length ? options : defaultOptions).map(
              (option, index) => (
                <option
                  disabled={option.disabled}
                  key={`option-${index}-${option.cod}`}
                  value={option.cod}
                  id={`option-${index}-${option.cod}`}
                  className={`my-2 ${option.disabled ? "!text-gray-400" : ""}`}
                  onClickCapture={() =>
                    option.cod !== "0" && onSelect?.(option.cod, option)
                  }
                >
                  {option.val}
                </option>
              )
            )}
          </select>

          <IconChevronDown
            color="#111928"
            size={28}
            className="absolute right-[4px] top-[25%] z-30 pointer-events-none"
          />
        </div>
        {hasError?.message && (
          <p
            className={`text-sm font-[400] text-[#EF4444] mt-[8px] ${
              floatError && "absolute"
            } `}
          >
            {hasError.message}
          </p>
        )}
      </div>
    );
  }
);

SimpleSelect.displayName = "SimpleSelect";

export default SimpleSelect;
