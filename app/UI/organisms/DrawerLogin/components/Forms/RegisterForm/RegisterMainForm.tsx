import { IconX } from "@tabler/icons-react";
import { FC, useEffect, useMemo, useState } from "react";
import { IdentificationForm } from "./IdentificationForm";
import { TocForm } from "./TocForm";
import { PasswordForm } from "./PasswordForm";
import { EmailForm } from "./EmailForm";
import { useRegisterFlow } from "~/hooks";
import { EnrollmentUnsuccessful } from "./EnrollmentUnsuccessful";
import { RutRegistered } from "./RutRegistered";
import { ValidationProcess } from "./ValidationProcess";
import { IdentificationAgentForm } from "./IdentificationAgentForm";
import { mqttClient } from "~/api/RegisterFlow.api";
import { useNavigate, useSearchParams } from "@remix-run/react";
import { RutValidations } from "./RutValidations";
import { PasswordSuccess } from "./PasswordSuccess";
import { onChangeRutFormat } from "~/utils";

type RegisterMainFormProps = {
  onClose: () => void;
  userType?: string;
  changeUserType?: (userType: string) => void;
  rut?: string;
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
    label: "Ingrese su correo",
    value: "email-form",
    number: 3,
  },
  {
    label: "Crear contraseña",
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
    label: "Ingrese su correo",
    value: "email-form",
    number: 3,
  },
  {
    label: "Crear contraseña",
    value: "password-form",
    number: 4,
  },
];

export const Steps: FC<StepsProps> = ({
  options = [],
  currentStep,
}: StepsProps) => {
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
  rutStates?: any;
  enlistmentState?: any;
  rut?: string;
  rut2?: string;
  passport?: string;
  onClickAgent?: () => void;
  onClickShareholder?: () => void;
  onReset?: () => void;
  emailState?: any;
  verifyEmail?: (email: string) => void;
  onClickTryAgain?: () => void;
  userType?: string;
  isLoading?: boolean;
  onClickBack?: () => void;
  onSuccess: () => void;
  currentEnrollmentAttemps?: number;
  errorMessage?: string;
  onClickSkip?: () => void
};

export enum FormRegisterSteps {
  IDENTIFICATION = "identification-form",
  IDENTIFICATION_AGENT = "identification-agent-form",
  TOC = "toc-form",
  EMAIL = "email-form",
  PASSWORD = "password-form",
  ENROLLMENT_UNSUCCESSFUL = "enrollment-unsuccessful",
  RUT_REGISTERED = "rut-registered",
  VALIDATION_PROCESS = "validation-process",
  RUT_VALIDATIONS = "rut-validations",
  PASSWORD_SUCCESS = "password-success",
}

const formStep: Record<FormRegisterSteps, FC<FormStepCommonProps>> = {
  [FormRegisterSteps.IDENTIFICATION]: IdentificationForm,
  [FormRegisterSteps.IDENTIFICATION_AGENT]: IdentificationAgentForm,
  [FormRegisterSteps.TOC]: TocForm,
  [FormRegisterSteps.EMAIL]: EmailForm,
  [FormRegisterSteps.PASSWORD]: PasswordForm,
  [FormRegisterSteps.ENROLLMENT_UNSUCCESSFUL]: EnrollmentUnsuccessful,
  [FormRegisterSteps.RUT_REGISTERED]: RutRegistered,
  [FormRegisterSteps.RUT_VALIDATIONS]: RutValidations,
  [FormRegisterSteps.VALIDATION_PROCESS]: ValidationProcess,
  [FormRegisterSteps.PASSWORD_SUCCESS]: PasswordSuccess,
};

const formLabelStep: Record<FormRegisterSteps, string> = {
  [FormRegisterSteps.IDENTIFICATION]: "Datos accionista",
  [FormRegisterSteps.IDENTIFICATION_AGENT]: "Datos apoderado",
  [FormRegisterSteps.TOC]: "",
  [FormRegisterSteps.EMAIL]: "Ingrese su correo",
  [FormRegisterSteps.PASSWORD]: "Crear contraseña",
  [FormRegisterSteps.ENROLLMENT_UNSUCCESSFUL]: "",
  [FormRegisterSteps.RUT_REGISTERED]: "",
  [FormRegisterSteps.VALIDATION_PROCESS]: "",
  [FormRegisterSteps.RUT_VALIDATIONS]: "",
  [FormRegisterSteps.PASSWORD_SUCCESS]: "",
};

const hiddenStepComponents = [
  FormRegisterSteps.ENROLLMENT_UNSUCCESSFUL,
  FormRegisterSteps.RUT_REGISTERED,
  FormRegisterSteps.RUT_VALIDATIONS,
  FormRegisterSteps.VALIDATION_PROCESS,
  FormRegisterSteps.PASSWORD_SUCCESS,
];

export type GlobalData = {
  id?: string;
  rut?: string;
  rut2?: string;
  email?: string;
  activation_token?: string;
  passport?: string;
  toc?: {
    uid: string;
    msg: string;
  };
};

export const RegisterMainForm: FC<RegisterMainFormProps> = ({
  onClose,
  userType,
  changeUserType,
  rut,
}) => {
  const {
    verifyRut,
    verifyEmail,
    emailState,
    createEnlistment,
    enlistmentState,
    rutStates,
    getEnlistment,
    getEnlistmentState,
    finishEnlistment,
    finishEnlistmentState,
    postCallback,
  } = useRegisterFlow();

  const params = useSearchParams();
  const activationToken = params[0].get("activation-token") ?? null;
  const rut2 = params[0].get("rut2") ?? null;
  const urlRut = params[0].get("rut") ?? null;
  const navigate = useNavigate();
  const [globalData, setGlobalData] = useState<GlobalData>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [currentStep, setCurrentStep] = useState(
    userType === "accionista"
      ? FormRegisterSteps.IDENTIFICATION
      : FormRegisterSteps.IDENTIFICATION_AGENT,
  );
  const [currentEnrollmentAttemps, setCurrentEnrollmentAttemps] = useState(0);

  const CurrentForm = useMemo(() => {
    return formStep[currentStep];
  }, [currentStep]);

  const handleSubmitIdentificationForm = (data: any) => {
    verifyRut.execute({
      params: {
        rut: data.rut.replace(/\./g, ""),
        type: userType,
      },
    });
    getEnlistment.execute({
      params: {
        rut: data.rut.replace(/\./g, ""),
        type: userType,
      },
    });
    setGlobalData((prev) => ({
      ...prev,
      rut: data.rut.replace(/\./g, ""),
      passport: data.passport,
    }));
  };

  const handleSubmitEmailForm = (data: any) => {
    createEnlistment.execute({
      data: {
        rut: globalData.rut,
        rut2: globalData.rut2,
        email: data.email,
        type: userType,
        sovosData: getEnlistment?.data?.sovos || globalData.toc,
      },
    });
  };

  const handleSubmitPasswordForm = (data: any) => {
    finishEnlistment.execute({
      data: {
        id:
          getEnlistment.data?.id ?? createEnlistment.data?.id ?? globalData?.id,
        rut: globalData.rut,
        rut2: globalData.rut2,
        password: data.password,
        type: userType,
        activation_token:
          getEnlistment?.data?.activation_token ??
          createEnlistment?.data?.activation_token ??
          globalData?.activation_token,
      },
      onError: (error) => {
        setErrorMessage(error.response?.data?.message || "");
      },
    });
  };

  const handleSubmitIdentificationAgentForm = (data: any) => {
    setGlobalData((prev) => ({
      ...prev,
      rut: data.rut.replace(/\./g, ""),
      rut2: data.rut2.replace(/\./g, ""),
    }));

    verifyRut.execute({
      params: {
        rut: data.rut.replace(/\./g, ""),
        rut2: data.rut2.replace(/\./g, ""),
        type: userType,
      },
    });

    getEnlistment.execute({
      params: {
        rut: data.rut.replace(/\./g, ""),
        rut2: data.rut2.replace(/\./g, ""),
        type: userType,
      },
    });
  };

  const handleSubmit = (data: any) => {
    data.rut = onChangeRutFormat(data.rut, 12).replace(/\./g, "");
    data.rut2 = data.rut2
      ? onChangeRutFormat(data.rut2, 12).replace(/\./g, "")
      : "";
    const isIdentificationForm =
      currentStep === FormRegisterSteps.IDENTIFICATION;

    if (isIdentificationForm) {
      handleSubmitIdentificationForm(data);
    }

    if (currentStep === FormRegisterSteps.IDENTIFICATION_AGENT) {
      handleSubmitIdentificationAgentForm(data);
    }

    const isEmailForm = currentStep === FormRegisterSteps.EMAIL;
    if (isEmailForm) {
      handleSubmitEmailForm(data);
    }

    const isLastStep = currentStep === FormRegisterSteps.PASSWORD;

    if (isLastStep) {
      handleSubmitPasswordForm(data);
    }
  };

  const resetFlow = () => {
    setCurrentStep(
      userType === "accionista"
        ? FormRegisterSteps.IDENTIFICATION
        : FormRegisterSteps.IDENTIFICATION_AGENT,
    );
    setGlobalData({});
    verifyRut.reset();
    verifyEmail.reset();
    createEnlistment.reset();
    getEnlistment.reset();
    finishEnlistment.reset();
  };

  const handleClose = () => {
    if (
      currentStep === FormRegisterSteps.EMAIL ||
      currentStep === FormRegisterSteps.PASSWORD
    ) {
      createEnlistment.execute({
        data: {
          rut: globalData.rut,
          rut2: globalData.rut2,
          email: globalData.email || "cancel@nectia.com",
          type: userType,
          sovosData: { token: "CANCEL_FLOW" },
        },
      });
    }

    resetFlow();
    onClose();
    navigate("/", { replace: true });
  };

  const handleVerifyEMail = (email: string) => {
    verifyEmail.reset();
    verifyEmail.execute({
      params: {
        email,
        rut: globalData.rut,
        type: userType,
      },
    });
  };

  const handleClickTryAgainToc = () => {
    setCurrentStep(FormRegisterSteps.TOC);
    setCurrentEnrollmentAttemps((prev) => prev + 1);
  };

  const handleClickSkipToc = () => {
    const dummyTxId = 's-'+globalData.rut
    postCallback.execute({
      data: {
        status: "200",
        transaction_id: dummyTxId,
        token: "DUMMY_SKIP_TOKEN",
        rut: globalData.rut,
        rut2: globalData.rut2,
        passport: globalData.passport,
        type: userType,
        step: "email-form",
      },
    });
  };

  const handleClickBack = () => {
    if (
      currentStep === FormRegisterSteps.EMAIL ||
      currentStep === FormRegisterSteps.PASSWORD
    ) {
      createEnlistment.execute({
        data: {
          rut: globalData.rut,
          rut2: globalData.rut2,
          email: globalData.email || "cancel@nectia.com",
          type: userType,
          sovosData: { token: "CANCEL_FLOW" },
        },
      });
    }

    setCurrentStep(FormRegisterSteps.IDENTIFICATION_AGENT);
    verifyRut.reset();
    getEnlistment.reset();
  };

  const handleSuccess = () => {
    handleClose();
  };

  const hiddenStep = hiddenStepComponents.includes(currentStep);

  useEffect(() => {
  

    if (rutStates.error) {
      const backendError =
        rutStates.errorData?.response?.data?.message ||
        rutStates.errorData?.message;
      if (String(backendError).includes("User blocked")) {
        setCurrentStep(FormRegisterSteps.ENROLLMENT_UNSUCCESSFUL);
        setErrorMessage(
          "Su usuario ha sido bloqueado por superar límite de intentos",
        );
        setCurrentEnrollmentAttemps(3);
        return;
      }
      setErrorMessage("");
    }

    if (
      (currentStep === FormRegisterSteps.IDENTIFICATION ||
        currentStep === FormRegisterSteps.IDENTIFICATION_AGENT) &&
      getEnlistmentState.isConsulted &&
      !getEnlistmentState.isLoading
    ) {
      const isAgent = userType === "corredor";


      if (isAgent) {
        if (getEnlistmentState.data) {

          const isEnrollmentUnsuccessful =
            getEnlistmentState.data?.step ===
            FormRegisterSteps.ENROLLMENT_UNSUCCESSFUL;
          setCurrentStep(
            isEnrollmentUnsuccessful
              ? FormRegisterSteps?.TOC
              : getEnlistmentState.data?.step ??
                  FormRegisterSteps.IDENTIFICATION_AGENT,
          );
        } else {
 

          if (!rutStates.isConsulted || rutStates.isLoading) return;

          if (
            rutStates.HasUserFolio &&
            rutStates.isConsulted &&
            globalData.rut2
          ) {
            setCurrentStep(FormRegisterSteps.TOC);
          } else {
            setCurrentStep(FormRegisterSteps.RUT_VALIDATIONS);
          }
        }
      } else {
        if (getEnlistmentState.data) {
          const isEnrollmentUnsuccessful =
            getEnlistmentState.data?.step ===
            FormRegisterSteps.ENROLLMENT_UNSUCCESSFUL;
          setCurrentStep(
            isEnrollmentUnsuccessful
              ? FormRegisterSteps?.TOC
              : getEnlistmentState.data?.step ??
                  FormRegisterSteps.IDENTIFICATION,
          );
        } else if (rutStates.HasUserFolio && rutStates.isConsulted) {
          setCurrentStep(FormRegisterSteps.RUT_REGISTERED);
        } else if (
          rutStates.isConsulted &&
          !rutStates.HasUserFolio &&
          rutStates.isUserExist
        ) {
          setCurrentStep(FormRegisterSteps.TOC);
        }
      }
    }
  }, [
    rutStates.HasUserFolio,
    rutStates.isConsulted,
    currentStep,
    getEnlistmentState.isConsulted,
    getEnlistmentState.isLoading,
    globalData.rut2,
    userType,
    rutStates.error,
    rutStates.errorData,
  ]);

  useEffect(() => {
    const functionReadMqttMessage = (topic: string, message: any) => {
      const decoder = new TextDecoder("utf-8");
      const jsonString = decoder.decode(message);
      const json = JSON.parse(jsonString);

      const { uid, msg } = json;
      if (uid === topic) {
        const sovosStatus = String(msg?.sovos?.status || msg?.status);
        if (sovosStatus !== "200") {
          createEnlistment.execute({
            data: {
              rut: globalData.rut,
              rut2: globalData.rut2,
              email: globalData.email || "dummy@nectia.com",
              type: userType,
              sovosData: { token: "SOVOS_FAILED_FLOW" },
            },
            onError: (error: any) => {
              if (error.response?.data?.message?.includes("User blocked")) {
                setErrorMessage(
                  "Su usuario ha sido bloqueado por superar límite de intentos",
                );
                setCurrentEnrollmentAttemps(3);
              }
              setCurrentStep(FormRegisterSteps.ENROLLMENT_UNSUCCESSFUL);
            },
            onSuccess: () => {
              setCurrentStep(FormRegisterSteps.ENROLLMENT_UNSUCCESSFUL);
            },
          });
        } else {
          getEnlistment.execute({
            params: {
              rut: globalData?.rut?.replace(/\./g, ""),
              type: userType,
              ...(userType !== "accionista" ? { rut2: globalData?.rut2?.replace(/\./g, "") } : {}),
            },
            onSuccess: () => {
              setCurrentStep(FormRegisterSteps.EMAIL);
            },
          });
          mqttClient.removeAllListeners();
        }
      }
    };

    if (currentStep === FormRegisterSteps.TOC && globalData.rut) {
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

  useEffect(() => {
    if (
      enlistmentState.isConsulted &&
      !enlistmentState.isLoading &&
      !createEnlistment.error
    ) {
      setCurrentStep(
        emailState.isExist
          ? FormRegisterSteps.PASSWORD
          : FormRegisterSteps.VALIDATION_PROCESS,
      );
    }
  }, [enlistmentState.isConsulted]);

  useEffect(() => {
    if (
      finishEnlistmentState.isConsulted &&
      !finishEnlistmentState.isLoading &&
      !finishEnlistment.error
    ) {
      setCurrentStep(FormRegisterSteps.PASSWORD_SUCCESS);
    }
  }, [finishEnlistmentState.isConsulted]);

  useEffect(() => {
    if (
      currentStep === FormRegisterSteps.VALIDATION_PROCESS &&
      getEnlistment.data &&
      !activationToken
    ) {
      setCurrentStep(
        getEnlistment.data?.step ?? FormRegisterSteps.VALIDATION_PROCESS,
      );
    }

    if (activationToken && !getEnlistment.loading && getEnlistment?.data) {
      setCurrentStep(
        getEnlistment.data?.step ?? FormRegisterSteps.VALIDATION_PROCESS,
      );
      setGlobalData({
        ...globalData,
        ...getEnlistment.data,
        rut: getEnlistment.data?.rut ?? globalData.rut,
        rut2: getEnlistment.data?.rut2 ?? globalData.rut2,
      });
    }
  }, [getEnlistment.data, getEnlistment.loading]);

  useEffect(() => {
    if (activationToken) {
      getEnlistment.execute({
        params: {
          activation_token: activationToken?.replaceAll(" ", "+"),
          rut: urlRut ?? globalData.rut,
          rut2: rut2 ?? globalData.rut2,
          type: rut2 ? "corredor" : "accionista",
        },
      });
    }
  }, [activationToken]);

  useEffect(() => {
    if (rut) {
      handleSubmitIdentificationForm({ rut } as any);
    }
  }, [rut]);

  return (
    <div className="h-full flex flex-col items-center justify-center">
      <div className="absolute top-0 w-full ">
        <button
          type="button"
          onClick={handleClose}
          className="self-end mr-4 cursor-pointer absolute top-0 right-0 mt-[24px]"
        >
          <IconX className="text-s-primary" size={24} />
        </button>
        <div className="w-[270px] min-w-[270px]  min-h-[78px] h-[78px]  absolute top-[60px] left-0 right-0 m-auto ">
          <img className="w-full h-full" src="/logo-black.svg" alt="logo" />
        </div>
      </div>
      <div className="w-full ">
        {!hiddenStep && (
          <>
            <div className="text-[#374151] text-2xl lg:text-4xl font-bold text-center">
              {formLabelStep[currentStep]}
            </div>
            <div className="mt-[32px] flex justify-center">
              <Steps
                options={
                  userType === "corredor" ? agentOptions : shareholderOptions
                }
                currentStep={currentStep}
              />
            </div>
          </>
        )}
        <div className="px-[24px] lg:px-[42px]">
          <CurrentForm
            currentEnrollmentAttemps={currentEnrollmentAttemps}
            userType={userType}
            onClickTryAgain={handleClickTryAgainToc}
            enlistmentState={enlistmentState}
            verifyEmail={handleVerifyEMail}
            emailState={emailState}
            rut={globalData.rut}
            rut2={globalData.rut2}
            passport={globalData.passport}
            isLoading={finishEnlistment.loading}
            onReset={resetFlow}
            onClickAgent={() => {
              setCurrentStep(FormRegisterSteps.IDENTIFICATION_AGENT);
              changeUserType?.("corredor");
            }}
            onClickShareholder={() => setCurrentStep(FormRegisterSteps.TOC)}
            rutStates={rutStates}
            onSubmit={handleSubmit}
            onClickBack={handleClickBack}
            onSuccess={handleSuccess}
            errorMessage={errorMessage}
            onClickSkip={handleClickSkipToc}
          />
        </div>
      </div>
    </div>
  );
};
