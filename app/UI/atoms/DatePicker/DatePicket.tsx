import dayjs from "dayjs";
import { forwardRef, useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import Skeleton from "react-loading-skeleton";
import "./styles.css";
interface Props {
  title: string;
  name?: string;
  defaultValue: string;
  classes?: string;
  floatError?: boolean;
  onSelect?: (option: Date | null) => void;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLSelectElement>) => void;
  hasError?: {
    message?: string;
    type?: string;
  };
  disabled?: boolean;
  isLoading?: boolean;
  value?: string | Date | null;
  minDate?: Date;
  maxDate?: Date;
  inputClass?: string;
  hint?: string | React.ReactNode;
  floatHint?: boolean;
  endIcon?: React.ReactNode;
  withoutMaxDate?: boolean;
  isClearable?: boolean;
}

const SimpleDatePicker = forwardRef<DatePicker, Props>(
  (
    {
      title,
      defaultValue,
      classes,
      onSelect,
      hasError,
      onBlur,
      floatError,
      disabled,
      isLoading = false,
      value,
      minDate,
      maxDate,
      inputClass = "",
      hint,
      floatHint,
      endIcon,
      withoutMaxDate,
      isClearable,
    },
    ref,
  ) => {
    const [loadingSkeleton, setLoadingSkeleton] = useState(true);
    const [isMounted, setIsMounted] = useState(false);

    const errorClass = hasError
      ? "border-bor-error bg-bg-error text-t-error"
      : "border-stroke";

    const disabledClass = disabled
      ? "!bg-gray-50 !cursor-not-allowed text-gray-400"
      : "bg-white";

    const handleChangeDate = (date: Date | null) => {
      if (onSelect) {
        onSelect(date);
      }
    };

    useEffect(() => {
      if (isMounted) {
        setLoadingSkeleton(isLoading);
      } else {
        setIsMounted(true);
      }
    }, [isMounted, isLoading]);

    if (loadingSkeleton) {
      return (
        <div className={`${classes} w-full`}>
          <Skeleton width={100} height={18} borderRadius={8} />
          <Skeleton width="100%" height={52} borderRadius={8} />
        </div>
      );
    }

    return (
      <div className={`${classes} relative w-full `}>
        {/* biome-ignore lint/a11y/noLabelWithoutControl: <explanation> */}
        <label className="mb-[10px] block text-sm  font-medium text-[#111928]">
          {title}
        </label>
        <DatePicker
          showYearDropdown
          locale="es"
          disabled={disabled}
          onBlur={onBlur}
          ref={ref}
          value={value ? dayjs(value).format("DD/MM/YYYY") : defaultValue}
          selected={value ? new Date(value) : null}
          onChange={handleChangeDate}
          minDate={minDate}
          maxDate={!withoutMaxDate ? maxDate ?? new Date() : undefined}
          isClearable={isClearable}
          wrapperClassName="w-full"
          popperClassName="!z-50"
          showMonthDropdown
          dropdownMode="select"
          showPopperArrow={false}
          className={`${
            value ? "" : "select-placeholder"
          }  ${inputClass}  ${disabledClass} relative cursor-pointer w-full text-base h-[52px] z-20 appearance-none rounded-lg border border-stroke border-[#D1D5DB] bg-white py-[10px] px-5 pr-[28px] text-[#111928] outline-hidden transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-gray-2 ${errorClass}`}
        />

        {endIcon && (
          <div className="absolute right-0 top-0 h-full flex items-center pr-[16px] z-20">
            {endIcon}
          </div>
        )}

        {hint && !hasError?.message && (
          <p
            className={`text-sm font-[400] text-[#6B7280] mt-[8px] ${
              floatHint ? "absolute bottom-[-24px] left-0" : ""
            }`}
          >
            {hint}
          </p>
        )}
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
  },
);

SimpleDatePicker.displayName = "DatePicker";

export default SimpleDatePicker;
