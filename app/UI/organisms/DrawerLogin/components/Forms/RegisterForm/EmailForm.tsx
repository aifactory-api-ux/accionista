import { IconX } from "@tabler/icons-react";
import { FC, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDebounce } from "~/hooks";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";

type FormInputs = {
  email: string;
};

type EmailFormProps = {
  onSubmit: (data: FormInputs) => void;
  verifyEmail?: (email: string) => void;
  isLoading?: boolean;
  enlistmentState?: {
    isLoading: boolean;
    isEnlisted: boolean;
    isError: boolean;
  };
  emailState?: {
    isExist: boolean;
    isConsulted: boolean;
    isLoading: boolean;
    currentEmail: string;
    hasEmail: boolean;
  };
  userType: string;
};
export const EmailForm: FC<EmailFormProps> = ({
  onSubmit,
  verifyEmail,
  emailState,
  enlistmentState,
  userType,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInputs>();
  const [emailValue, setEmailValue] = useState("");

  const debounceValue = useDebounce(emailValue, 500);

  const isDiferent = emailState?.isConsulted && !emailState.isExist;
  const noHaveEmail =
    emailState?.isConsulted && !emailState?.hasEmail && !emailState?.isExist;
  const isExistEmail = emailState?.isConsulted && emailState?.isExist;

  const errorMessageEmail = errors.email;

  useEffect(() => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const isValidEmail = emailRegex.exec(debounceValue);
    if (debounceValue && isValidEmail) {
      verifyEmail?.(debounceValue);
    }
  }, [debounceValue]);

  return (
    <form className="mt-[32px]" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <SimpleInput
          placeholder="nombre@ejemplo.com"
          classes="w-full"
          hasError={errorMessageEmail}
          title="Email"
          type="email"
          endIcon={
            isExistEmail ? (
              <img
                className="w-[32px] h-[32px]"
                src="/check-circle.svg"
                alt="check-icon"
              />
            ) : emailState?.isLoading ? (
              <div className=" flex justify-center">
                <div className="loader-spinner"></div>
              </div>
            ) : isDiferent && !noHaveEmail ? (
              <IconX color="#EF4444" size={24} />
            ) : null
          }
          {...register("email", {
            onChange: (e) => {
              setEmailValue(e.target.value);
              return e;
            },
            required: {
              value: true,
              message: "Campo requerido",
            },
          })}
        />
      </div>
      <Button
        type="submit"
        classes="text-s-primary h-[48px] w-full mb-4 hover:bg-s-primary hover:text-white mt-[24px] cursor-pointer"
        border
        isLoading={enlistmentState?.isLoading}
        disabled={emailState?.isLoading || !emailValue || !!errors.email}
        rounded="xl"
      >
        Siguiente
      </Button>
    </form>
  );
};
