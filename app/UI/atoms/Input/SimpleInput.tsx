import React, { forwardRef, useEffect, useState } from "react";
import Skeleton from "react-loading-skeleton";

interface Props {
  title: string;
  name?: string;
  placeholder?: string;
  hint?: string | React.ReactNode;
  classes?: string;
  type?: string;
  disabled?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  hasError?: {
    message?: string | React.ReactNode;
    type?: string;
  };
  inputClass?: string;
  endIcon?: React.ReactNode;
  value?: string;
  isLoading?: boolean;
  floatHint?: boolean;
  readonly?: boolean;
  min?: number | string;
  max?: number | string;
  onPaste?: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  autoComplete?: string;
}

const SimpleInput = forwardRef(
  (
    {
      title,
      name,
      placeholder,
      hint,
      classes,
      hasError,
      onChange,
      onBlur,
      disabled = false,
      type = "text",
      inputClass,
      floatHint,
      endIcon,
      value,
      isLoading = false,
      readonly = false,
      max,
      min,
      onPaste,
      autoComplete,
    }: Props,
    ref: React.Ref<HTMLInputElement>
  ) => {
    const [loadingSkeleton, setLoadingSkeleton] = useState(true);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
      if (isMounted) {
        setLoadingSkeleton(isLoading);
      } else {
        setIsMounted(true);
      }
    }, [isMounted, isLoading]);

    const errorClass = hasError
      ? "!border-bor-error bg-bg-error text-t-error"
      : "border-stroke";

    const disabledClass = disabled
      ? "!bg-gray-50 !cursor-not-allowed text-gray-400"
      : "bg-white";

    if (loadingSkeleton) {
      return (
        <div className={`${classes} w-full`}>
          <Skeleton width={100} height={18} borderRadius={8} />
          <Skeleton width="100%" height={52} borderRadius={8} />
        </div>
      );
    }

    return (
      <div className={`${classes} w-full`}>
        {/* biome-ignore lint/a11y/noLabelWithoutControl: <explanation> */}
        <label className="mb-[10px] block text-sm  font-medium text-[#111928]">
          {title}
        </label>
        <div
          className={`flex flex-col items-start justify-start w-full relative`}
        >
          <div className="relative w-full relative">
            <input
              onPaste={onPaste}
              value={value}
              onBlur={onBlur}
              onChange={onChange}
              ref={ref}
              name={name}
              type={type}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readonly}
              min={min}
              max={max}
              autoComplete={autoComplete}
              className={` ${disabledClass} text-base relative  h-[52px] z-20 w-full appearance-none rounded-lg border border-stroke border-[#D1D5DB] bg-white py-[10px] px-5 text-[#111928] outline-hidden transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-gray-2 ${errorClass} ${inputClass}`}
            />

            {endIcon && (
              <div className="absolute right-0 top-0 h-full flex items-center pr-[16px] z-20">
                {endIcon}
              </div>
            )}
          </div>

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
                floatHint ? "absolute bottom-[-24px] left-0" : ""
              }`}
            >
              {hasError.message}
            </p>
          )}
        </div>
      </div>
    );
  }
);

SimpleInput.displayName = "SimpleInput";

export default SimpleInput;
