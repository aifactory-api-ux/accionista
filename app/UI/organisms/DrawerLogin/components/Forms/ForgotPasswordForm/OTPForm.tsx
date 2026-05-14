import React, { FC, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Button from "~/UI/atoms/Button/Button";

type OTPFormProps = {
  onSubmit: (values: any) => void;
  resendEmail?: () => void;
  isLoading?: boolean;
  verifyOtpState?: {
    isConsulted: boolean;
    hasError: boolean;
  };
};

export const OTPForm: FC<OTPFormProps> = ({
  onSubmit,
  resendEmail,
  verifyOtpState,
  isLoading,
}) => {
  const { register, handleSubmit, formState, reset } = useForm();
  const [timeLeft, setTimeLeft] = useState<number>(180); // 3 minutos en segundos

  const formatTime = (seconds: number): string => {
    const minutes: string = String(Math.floor(seconds / 60)).padStart(2, "0");
    const secs: string = String(seconds % 60).padStart(2, "0");
    return `${minutes}:${secs}`;
  };

  const handleChange = (event: any) => {
    const currentId = event.target.id;
    const value = event.target.value;
    const currentInputIndex = currentId.split(".")[1];
    const nextInput = `code.${Number(currentInputIndex) + 1}`;
    const previousInput = `code.${Number(currentInputIndex) - 1}`;

    const nextInputRef = document.getElementById(nextInput);
    const previousInputRef = document.getElementById(previousInput);
    if (nextInputRef && value) {
      nextInputRef.focus();
    }

    if (previousInputRef && !value) {
      previousInputRef.focus();
    }
  };

  const hasError =
    formState.errors?.code ||
    (verifyOtpState?.isConsulted && verifyOtpState.hasError);

  const handleCustomSubmit = (values: any) => {
    onSubmit({
      clave: values.code.join(""),
    });
  };

  const handleClickResendEmail = () => {
    setTimeLeft(180);
    resendEmail?.();
  };

  useEffect(() => {
    if (timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft]);

  useEffect(() => {
    return () => {
      setTimeLeft(180);
      reset();
    };
  }, []);

  return (
    <form
      onSubmit={handleSubmit(handleCustomSubmit)}
      className="w-full mt-[32px]"
    >
      <div className="flex justify-between gap-[12px]">
        <input
          maxLength={1}
          minLength={1}
          id="code.0"
          className={`border text-[28px] ${
            hasError ? "border-[#EF4444] text-[#EF4444]" : "border-[#374151]"
          } text-center rounded-[15px] w-[60px] h-[60px]`}
          {...register("code.0", { required: true, onChange: handleChange })}
        />
        <input
          maxLength={1}
          minLength={1}
          id="code.1"
          className={`border text-[28px] ${
            hasError ? "border-[#EF4444] text-[#EF4444]" : "border-[#374151]"
          }  text-center rounded-[15px] w-[60px] h-[60px]`}
          {...register("code.1", { required: true, onChange: handleChange })}
        />
        <input
          maxLength={1}
          minLength={1}
          id="code.2"
          className={`border text-[28px] ${
            hasError ? "border-[#EF4444] text-[#EF4444]" : "border-[#374151]"
          } text-center rounded-[15px] w-[60px] h-[60px]`}
          {...register("code.2", { required: true, onChange: handleChange })}
        />
        <input
          maxLength={1}
          minLength={1}
          id="code.3"
          className={`border text-[28px] ${
            hasError ? "border-[#EF4444] text-[#EF4444]" : "border-[#374151]"
          }  text-center rounded-[15px] w-[60px] h-[60px]`}
          {...register("code.3", { required: true, onChange: handleChange })}
        />
        <input
          maxLength={1}
          minLength={1}
          id="code.4"
          className={`border text-[28px] ${
            hasError ? "border-[#EF4444] text-[#EF4444]" : "border-[#374151]"
          }  text-center rounded-[15px] w-[60px] h-[60px]`}
          {...register("code.4", { required: true, onChange: handleChange })}
        />
      </div>
      <div>
        <div className="flex items-center text-sm  mt-4">
          <span className="mr-[4px]">¿No recibiste el email?</span>

          {timeLeft > 0 ? (
            <span className="text-s-primary">
              Espere <span className="font-bold">{formatTime(timeLeft)}</span>{" "}
              para reenviar código
            </span>
          ) : (
            <Button
              type="button"
              style={{ padding: 0 }}
              onClick={handleClickResendEmail}
              classes="text-s-primary font-bold  cursor-pointer hover:underline"
            >
              Haz click aquí para reenviar
            </Button>
          )}
        </div>
      </div>
      <Button
        type="submit"
        classes="h-[48px] text-s-primary w-full mb-4 hover:bg-s-primary hover:text-white mt-[24px] cursor-pointer"
        border
        rounded="xl"
        isLoading={isLoading}
      >
        Cambiar contraseña
      </Button>
    </form>
  );
};
