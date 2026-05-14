import { IconX } from "@tabler/icons-react";
import { FC, useEffect, useMemo, useState } from "react";
import { IdentificationForm } from "./IdentificationForm";
import { TocForm } from "./TocForm";
import { PasswordForm } from "./PasswordForm";
import { useForgotPassWordFlow } from "~/hooks";
import { EnrollmentUnsuccessful } from "./EnrollmentUnsuccessful";
import { OTPForm } from "./OTPForm";
import { IdentificationAgentForm } from "./IdentificationAgentForm";
import { PasswordUpdateSuccess } from "./PasswordUpdateSuccess";
import { mqttClient } from "~/api/RegisterFlow.api";
import { IdentificationAdminForm } from "./IdentificationAdminForm";

type ForgotPasswordMainFormProps = {
  onClose: () => void;
  userType?: string;
  redirectToRegister?: ({ rut }: { rut?: string }) => void;
};

type StepsProps = {
  options?: {
    label: string;
    value: string;
    number: number;
  }[];
  currentStep?: string;
};

const agentOptions = [
  {
    label: "Datos apoderado",
    value: "identification-agent-form",
    number: 1,
  },
  {
    label: "Validación identidad biométrica",
    value: "toc-form",
    number: 2,
  },
  {
    label: "Validación",
    value: "otp-form",
    number: 3,
  },
  {
    label: "Nueva contraseña",
    value: "password-form",
    number: 4,
  },
];

const shareholderOptions = [
  {
    label: "Rut accionista",
    value: "identification-form",
    number: 1,
  },
  {
    label: "Validación identidad biométrica",
    value: "toc-form",
    number: 2,
  },
  {
    label: "Validación",
    value: "otp-form",
    number: 3,
  },
  {
    label: "Nueva contraseña",
    value: "password-form",
    number: 4,
  },
];

const adminOptions = [
  {
    label: "Rut administrador",
    value: "identification-admin-form",
    number: 1,
  },
  {
    label: "Validación identidad biométrica",
    value: "toc-form",
    number: 2,
  },
  {
    label: "Validación",
    value: "otp-form",
    number: 3,
  },
  {
    label: "Nueva contraseña",
    value: "password-form-admin",
    number: 4,
  },
];

const Steps: FC<StepsProps> = ({ options = [], currentStep }: StepsProps) => {
  return (
    <div className="flex gap-[10px]">
      {options.map((option, index) => {
        const isActive = option.value === currentStep;
        const isCompleted = index < option.number - 1;

        return (
          <div
            key={`${option.value}-${index}`}
            className="flex items-center justify-center gap-[10px]"
          >
            <div
              className={`flex items-center justify-center min-w-[32px] min-h-[32px] w-[32px] h-[32px] rounded-full border ${
                isActive || isCompleted
                  ? "border-s-secondary"
                  : "border-t-secondary"
              }`}
            >
              <span
                className={`text-sm font-medium ${
                  isActive || isCompleted
                    ? "text-s-secondary"
                    : "text-t-secondary"
                } `}
              >
                {option.number}
              </span>
            </div>
            {isActive && (
              <div className="flex items-center">
                <span className="text-s-secondary text-sm lg:text-base font-medium">
                  {option.label}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

type FormStepCommonProps = {
  onSubmit: (data: any) => void;
  rut?: string;
  rut2?: string;
  onReset?: () => void;
  onClickTryAgain?: () => void;
  onClickSkip?: () => void;
  onSuccess: () => void;
  userType?: string;
  isLoading?: boolean;
  userHasForeign?: boolean;
  passport?: string;
  verifyRutState?: {
    userExist?: boolean;
    isConsulted?: boolean;
    isForeigner?: boolean;
  };
  verifyOtpState?: {
    isConsulted: boolean;
    hasError: boolean;
  };
  resendEmail: () => void;
  errorMessage?: string;
  currentEnrollmentAttemps?: number;
};

enum ForgotPasswordSteps {
  IDENTIFICATION = "identification-form",
  IDENTIFICATION_AGENT = "identification-agent-form",
  IDENTIFICATION_ADMIN = "identification-admin-form",
  TOC = "toc-form",
  PASSWORD = "password-form",
  PASSWORD_ADMIN = "password-form-admin",
  ENROLLMENT_UNSUCCESSFUL = "enrollment-unsuccessful",
  OTP_FORM = "otp-form",
  PASSWORD_UPDATE_SUCCESS = "password-update-success",
}

const formStep: Record<ForgotPasswordSteps, FC<FormStepCommonProps>> = {
  [ForgotPasswordSteps.IDENTIFICATION]: IdentificationForm,
  [ForgotPasswordSteps.IDENTIFICATION_AGENT]: IdentificationAgentForm,
  [ForgotPasswordSteps.IDENTIFICATION_ADMIN]: IdentificationAdminForm,
  [ForgotPasswordSteps.TOC]: TocForm,
  [ForgotPasswordSteps.PASSWORD]: PasswordForm,
  [ForgotPasswordSteps.PASSWORD_ADMIN]: PasswordForm,
  [ForgotPasswordSteps.ENROLLMENT_UNSUCCESSFUL]: EnrollmentUnsuccessful,
  [ForgotPasswordSteps.OTP_FORM]: OTPForm,
  [ForgotPasswordSteps.PASSWORD_UPDATE_SUCCESS]: PasswordUpdateSuccess,
};

const formLabelStep: Record<ForgotPasswordSteps, string> = {
  [ForgotPasswordSteps.IDENTIFICATION]: "Datos accionista",
  [ForgotPasswordSteps.IDENTIFICATION_AGENT]: "Datos apoderado",
  [ForgotPasswordSteps.IDENTIFICATION_ADMIN]: "Datos administrador",
  [ForgotPasswordSteps.TOC]: "",
  [ForgotPasswordSteps.PASSWORD]: "Ingrese su nueva contraseña",
  [ForgotPasswordSteps.PASSWORD_ADMIN]: "Datos administrador",
  [ForgotPasswordSteps.ENROLLMENT_UNSUCCESSFUL]: "",
  [ForgotPasswordSteps.OTP_FORM]: "Cambie su clave de acceso",
  [ForgotPasswordSteps.PASSWORD_UPDATE_SUCCESS]: "",
};

const hiddenStepComponents = [
  ForgotPasswordSteps.ENROLLMENT_UNSUCCESSFUL,
  ForgotPasswordSteps.PASSWORD_UPDATE_SUCCESS,
];

type GlobalData = {
  rut?: string;
  rut2?: string;
  email?: string;
  otp?: string;
  passport?: string;
  toc?: {
    uid: string;
    msg: string;
  };
  transaction_id?: string;
};

export const ForgotPasswordMainForm: FC<ForgotPasswordMainFormProps> = ({
  onClose,
  userType,
  redirectToRegister,
}) => {
  const {
    verifyRut,
    callbackRecoveryPassword,
    userExist,
    verifyOTPRecoveryPassword,
    resetPassword,
    resetAdminPassword,
  } = useForgotPassWordFlow();

  const [errorMessage, setErrorMessage] = useState("");
  const [currentEnrollmentAttemps, setCurrentEnrollmentAttemps] = useState(0);

  const params = new URLSearchParams(window.location.search);
  const logindId = params.get("id") ?? null;

  const [globalData, setGlobalData] = useState<GlobalData>({});
  const [currentStep, setCurrentStep] = useState(
    userType === "accionista"
      ? ForgotPasswordSteps.IDENTIFICATION
      : userType === "corredor"
      ? ForgotPasswordSteps.IDENTIFICATION_AGENT
      : ForgotPasswordSteps.IDENTIFICATION_ADMIN,
  );

  const [callbackMessage, setCallbackMessage] = useState<{ mail: string }>();

  const CurrentForm = useMemo(() => {
    return formStep[currentStep];
  }, [currentStep]);

  const handleSubmitIdentificationForm = (data: any) => {
    verifyRut.execute({
      params: {
        rut: data.rut.replace(/\./g, ""),
        rut2: data.rut2?.replace(/\./g, ""),
        type: userType,
        device_info: navigator.userAgent,
      },
    });
    setGlobalData((prev) => ({
      ...prev,
      rut: data.rut.replace(/\./g, ""),
      rut2: data.rut2?.replace(/\./g, ""),
      passport: data.passport,
    }));
  };

  const handleSubmitVerifyOtp = (data) => {
    verifyOTPRecoveryPassword.execute({
      params: {
        rut: globalData.rut,
        rut2: globalData.rut2,
        type: userType,
        clave: data.clave,
      },
      onError: (error: any) => {
        if (
          error.response?.data?.message?.includes("User blocked") ||
          error.response?.data?.message?.includes("Internal server error")
        ) {
          setErrorMessage(
            "Su usuario ha sido bloqueado por superar límite de intentos",
          );
          setCurrentEnrollmentAttemps(3);
          setCurrentStep(ForgotPasswordSteps.ENROLLMENT_UNSUCCESSFUL);
        } else {
          setErrorMessage(error.response?.data?.message || "Código incorrecto");
        }
      },
    });
    setGlobalData({
      ...globalData,
      otp: data.clave,
    });
  };

  const handleSubmitUpdatePassword = (data) => {
    resetPassword.execute({
      data: {
        rut: globalData.rut,
        rut2: globalData.rut2,
        type: userType,
        clave: globalData.otp,
        password: data.password,
      },
      onError: (error) => {
        setErrorMessage(error.response?.data?.message || "");
      },
    });
  };

  const handleSubmitResetAdminPassword = (data) => {
    resetAdminPassword.execute({
      data: {
        rut: globalData.rut,
        clave: globalData.otp,
        newPassword: data.password,
        loginId: logindId?.replaceAll(" ", "+"),
      },
      onError: (error) => {
        setErrorMessage(error.response?.data?.message || "");
      },
    });
  };

  const handleSubmit = (data: any) => {
    const isIdentificationForm =
      currentStep === ForgotPasswordSteps.IDENTIFICATION ||
      currentStep === ForgotPasswordSteps.IDENTIFICATION_AGENT ||
      currentStep === ForgotPasswordSteps.IDENTIFICATION_ADMIN;
    const hasPassport = !!data.passport;

    if (isIdentificationForm && !hasPassport) {
      return handleSubmitIdentificationForm(data);
    }

    if (isIdentificationForm && hasPassport) {
      setGlobalData((prev) => ({
        ...prev,
        passport: data.passport,
      }));
      return setCurrentStep(ForgotPasswordSteps.TOC);
    }

    if (currentStep === ForgotPasswordSteps.OTP_FORM) {
      return handleSubmitVerifyOtp(data);
    }

    if (currentStep === ForgotPasswordSteps.PASSWORD) {
      return handleSubmitUpdatePassword(data);
    }

    if (currentStep === ForgotPasswordSteps.PASSWORD_ADMIN) {
      return handleSubmitResetAdminPassword(data);
    }
  };

  const resetFlow = () => {
    setCurrentStep(
      userType === "accionista"
        ? ForgotPasswordSteps.IDENTIFICATION
        : userType === "corredor"
        ? ForgotPasswordSteps.IDENTIFICATION_AGENT
        : ForgotPasswordSteps.IDENTIFICATION_ADMIN,
    );
    setGlobalData({});
    verifyRut.reset();
    verifyOTPRecoveryPassword.reset();
    resetPassword.reset();
    callbackRecoveryPassword.reset();
    resetAdminPassword.reset();
  };

  const handleClose = () => {
    // If user is closing the modal while in the OTP or PASSWORD steps, we consider it a failed attempt to prevent bypassing the limit by just refreshing/closing
    if (
      (currentStep === ForgotPasswordSteps.OTP_FORM ||
        currentStep === ForgotPasswordSteps.PASSWORD ||
        currentStep === ForgotPasswordSteps.PASSWORD_ADMIN) &&
      globalData.rut
    ) {
      verifyOTPRecoveryPassword.execute({
        params: {
          rut: globalData.rut,
          rut2: globalData.rut2,
          type: userType,
          clave: "CANCEL_FLOW", // Specific flag to let backend know to deduct an attempt
        },
      });
    }

    resetFlow();
    onClose();
  };

  const handleClickTryAgainToc = () => {
    setCurrentStep(ForgotPasswordSteps.TOC);
  };

  const handleClickSkipToc = () => {
    const dummyTxId = "dummy_tx_id_" + Math.random().toString(36).substring(7);
    setGlobalData((prev) => ({
      ...prev,
      transaction_id: dummyTxId,
    }));
    callbackRecoveryPassword.execute({
      data: {
        rut: globalData.rut,
        rut2: globalData.rut2,
        type: userType,
        transaction_id: dummyTxId,
        status: "200",
      },
      onSuccess: (res) => {
        handleCompleteEnrollment({
          transaction_id: res.data.transaction_id,
          mail: res.data.mail,
        });
      },
    });
  };

  const resendEmail = () => {
    callbackRecoveryPassword.execute({
      data: {
        toc: globalData.toc,
        rut: globalData.rut,
        rut2: globalData.rut2,
        type: userType,
        transaction_id: globalData.transaction_id,
      },
    });
  };

  const handleCompleteEnrollment = (msg: any) => {
    setCallbackMessage(msg);
    setGlobalData({
      ...globalData,
      toc: msg,
      transaction_id: msg.transaction_id,
    });
  };

  const hiddenStep = hiddenStepComponents.includes(currentStep);
  const formStepOptionsDic: Record<string, any[]> = {
    accionista: shareholderOptions,
    corredor: agentOptions,
    administrador: adminOptions,
  };
  const formStepOptions = formStepOptionsDic[userType || "accionista"];
  const isAdmin = userType === "administrador";

  useEffect(() => {
    if (
      currentStep === ForgotPasswordSteps.IDENTIFICATION ||
      currentStep === ForgotPasswordSteps.IDENTIFICATION_AGENT ||
      currentStep === ForgotPasswordSteps.IDENTIFICATION_ADMIN
    ) {
      const existRecoveryPassword =
        verifyRut?.data?.message === "Recovery password request already exists";

      const isForeigner = verifyRut?.data?.userHasForeign;
      if (isForeigner) {
        return;
      }

      // Intercept User blocked error from Step 1
      const blockedErrMessage =
        verifyRut?.errorData?.response?.data?.message ||
        verifyRut?.errorData?.message ||
        "";
      if (
        typeof blockedErrMessage === "string" &&
        blockedErrMessage.includes("User blocked")
      ) {
        setErrorMessage(
          "Su usuario ha sido bloqueado por superar límite de intentos",
        );
        setCurrentEnrollmentAttemps(3);
        setCurrentStep(ForgotPasswordSteps.ENROLLMENT_UNSUCCESSFUL);
        return;
      }

      if (
        (verifyRut.data?.exist && verifyRut.data?.hasAccount) ||
        existRecoveryPassword
      ) {
        setCurrentStep(ForgotPasswordSteps.TOC);
      } else if (verifyRut.data && !verifyRut.data?.hasAccount) {
        redirectToRegister?.({
          rut: globalData.rut,
        });
        verifyRut.reset();
     
      } else {
        setCurrentStep(
          userType === "accionista"
            ? ForgotPasswordSteps.IDENTIFICATION
            : userType === "corredor"
            ? ForgotPasswordSteps.IDENTIFICATION_AGENT
            : ForgotPasswordSteps.IDENTIFICATION_ADMIN,
        );
      }
    }
  }, [currentStep, verifyRut.data, verifyRut.errorData]);

  useEffect(() => {
    if (currentStep === ForgotPasswordSteps.TOC && callbackMessage?.mail) {
      setCurrentStep(ForgotPasswordSteps.OTP_FORM);
    }
  }, [callbackMessage?.mail]);

  useEffect(() => {
    if (
      currentStep === ForgotPasswordSteps.OTP_FORM &&
      verifyOTPRecoveryPassword.data?.status !== 400 &&
      !verifyOTPRecoveryPassword.error &&
      !verifyOTPRecoveryPassword.loading
    ) {
      setCurrentStep(
        isAdmin
          ? ForgotPasswordSteps.PASSWORD_ADMIN
          : ForgotPasswordSteps.PASSWORD,
      );
    }
  }, [verifyOTPRecoveryPassword.data]);

  useEffect(() => {
    if (
      currentStep === ForgotPasswordSteps.PASSWORD &&
      resetPassword.data?.status !== 400 &&
      !resetPassword.error &&
      !resetPassword.loading
    ) {
      setCurrentStep(ForgotPasswordSteps.PASSWORD_UPDATE_SUCCESS);
    }
  }, [resetPassword.data]);

  useEffect(() => {
    if (
      currentStep === ForgotPasswordSteps.PASSWORD_ADMIN &&
      resetAdminPassword.data?.status !== 400 &&
      !resetAdminPassword.error &&
      !resetAdminPassword.loading
    ) {
      setCurrentStep(ForgotPasswordSteps.PASSWORD_UPDATE_SUCCESS);
    }
  }, [resetAdminPassword.data]);

  useEffect(() => {
    const functionReadMqttMessage = (topic: string, message: any) => {
      const decoder = new TextDecoder("utf-8");
      const jsonString = decoder.decode(message);
      const json = JSON.parse(jsonString);
      const { uid, msg } = json;
      if (uid === topic) {
        if (String(msg.status) !== "200") {
          verifyOTPRecoveryPassword.execute({
            params: {
              rut: globalData.rut,
              rut2: globalData.rut2,
              type: userType,
              clave: "SOVOS_FAILED_FLOW",
            },
            onError: (error: any) => {
              if (error.response?.data?.message?.includes("User blocked")) {
                setErrorMessage(
                  "Su usuario ha sido bloqueado por superar límite de intentos",
                );
                setCurrentEnrollmentAttemps(3);
              } else {
                setErrorMessage(""); // Fallback to generic message inside component
              }

              setCurrentStep(ForgotPasswordSteps.ENROLLMENT_UNSUCCESSFUL);
            },
            onSuccess: () => {
              setErrorMessage("");

              setCurrentStep(ForgotPasswordSteps.ENROLLMENT_UNSUCCESSFUL);
            },
          });
        } else {
          handleCompleteEnrollment(msg);
        }
      }

      mqttClient.removeAllListeners();
    };

    if (currentStep === ForgotPasswordSteps.TOC && globalData.rut) {
      mqttClient.subscribe(`s-${globalData.rut}`);
      mqttClient.on("message", functionReadMqttMessage);
    }
    return () => {
      if (globalData.rut) {
        mqttClient.unsubscribe(`s-${globalData.rut}`);
        mqttClient.removeListener("message", functionReadMqttMessage);
        mqttClient.removeAllListeners();
      }
    };
  }, [currentStep, globalData.rut]);

  return (
    <div className="h-full  flex flex-col items-center justify-center">
      <div className=" top-0 w-full ">
        <button
          type="button"
          onClick={handleClose}
          className="self-end mr-4 cursor-pointer absolute top-0 right-0 mt-[24px]"
        >
          <IconX className="text-s-primary" size={24} />
        </button>
        <div className="w-[270px] min-w-[270px]  min-h-[78px] h-[78px]  top-[60px] left-0 right-0 m-auto mb-[32px] ">
          <img className="w-full h-full" src="/logo-black.svg" alt="logo" />
        </div>
      </div>
      <div className="w-full ">
        {!hiddenStep && (
          <>
            <div className="text-[#374151] text-2xl lg:text-4xl font-bold text-center mx-4 ">
              {formLabelStep[currentStep]}
            </div>
            {currentStep === ForgotPasswordSteps.OTP_FORM &&
              callbackMessage?.mail && (
                <div className="text-center text-sm mt-[14px]">
                  Ingrese el código de validación enviado a{" "}
                  {callbackMessage?.mail}
                </div>
              )}
            <div className="mt-[32px] flex justify-center">
              <Steps options={formStepOptions} currentStep={currentStep} />
            </div>
          </>
        )}
        <div className="px-[24px] lg:px-[42px]">
          <CurrentForm
            currentEnrollmentAttemps={currentEnrollmentAttemps}
            verifyRutState={{
              userExist: userExist,
              isConsulted: verifyRut.error || verifyRut.success,
              isForeigner: !!verifyRut?.data?.userHasForeign,
            }}
            verifyOtpState={{
              hasError: verifyOTPRecoveryPassword.data?.status === 400,
              isConsulted:
                verifyOTPRecoveryPassword.data ??
                verifyOTPRecoveryPassword.error,
            }}
            resendEmail={resendEmail}
            userType={userType}
            onSuccess={() => handleClose()}
            onClickTryAgain={handleClickTryAgainToc}
            onClickSkip={handleClickSkipToc}
            rut={globalData.rut}
            rut2={globalData.rut2}
            onReset={resetFlow}
            onSubmit={handleSubmit}
            userHasForeign={!!verifyRut.data?.userHasForeign}
            passport={globalData.passport}
            errorMessage={errorMessage}
            isLoading={
              verifyRut.loading ||
              verifyOTPRecoveryPassword.loading ||
              resetPassword.loading ||
              callbackRecoveryPassword.loading ||
              resetAdminPassword.loading
            }
          />
        </div>
      </div>
    </div>
  );
};
