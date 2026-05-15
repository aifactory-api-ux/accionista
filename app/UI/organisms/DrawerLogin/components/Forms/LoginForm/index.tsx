import { IconX } from "@tabler/icons-react";
import { FC, useState } from "react";
import { AuthTabs } from "../../AuthTabs";
import { ShareholdersForm } from "../ShareholdersForm";
import { AgentForm } from "../AgentForm";
import { AuditorForm } from "../AuditorForm";

type LoginFormProps = {
  onClose: () => void;
  onClickRegister?: () => void;
  onClickForgotPassword?: (userType: string) => void;
  isLoading?: boolean;
  onSubmit: (data: any) => void;
  hasError?: boolean;
  onChangeTab?: (value: string) => void;
  userType?: string;
  authError?: any;
};

type ShareholderFormValues = {
  rut: string;
  password: string;
};

type AgentFormValues = {
  rut: string;
  rut2: string;
  password: string;
};

export const LoginForm: FC<LoginFormProps> = ({
  onClose,
  onClickRegister,
  onClickForgotPassword,
  isLoading,
  hasError,
  onSubmit,
  onChangeTab,
  userType = "accionista",
  authError,
}) => {
  const [currentTab, setCurrentTab] = useState(userType);

  const handleSubmit = (values: ShareholderFormValues | AgentFormValues) => {
    if (currentTab === "accionista" || currentTab === "auditor") {
      const { rut, password } = values as ShareholderFormValues;
      return onSubmit && onSubmit({ rut, password, type: currentTab });
    } else {
      const { rut, rut2, password } = values as AgentFormValues;
      return onSubmit && onSubmit({ rut, rut2, password, type: currentTab });
    }
  };

  const handleChangeTab = (value: string) => {
    setCurrentTab(value);
    onChangeTab && onChangeTab(value);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center">
      <div className="absolute top-0 w-full ">
        <button
          type="button"
          onClick={onClose}
          className="self-end mr-4 cursor-pointer absolute top-0 right-0 mt-[24px]"
        >
          <IconX className="text-s-primary" size={24} />
        </button>
        <div className="w-[170px] h-[60px]  absolute top-[60px] left-0 right-0 m-auto ">
          <img src="/logo-black.svg" alt="logo" />
        </div>
      </div>
      <div className="w-full px-[29px] lg:px-[42px] mt-[150px]">
        <AuthTabs currentTab={userType} onClick={handleChangeTab} />
      </div>

      {currentTab === "accionista" ? (
        <ShareholdersForm
          hasError={hasError}
          onClickRegister={onClickRegister}
          onClickForgotPassword={onClickForgotPassword}
          isLoading={isLoading}
          onSubmit={handleSubmit}
        />
      ) : currentTab === "auditor" ? (
        <AuditorForm
          hasError={hasError}
          isLoading={isLoading}
          onSubmit={handleSubmit}
        />
      ) : (
        <AgentForm
          authError={authError}
          hasError={hasError}
          onClickRegister={onClickRegister}
          isLoading={isLoading}
          onSubmit={handleSubmit}
          onClickForgotPassword={onClickForgotPassword}
        />
      )}

      <div />
    </div>
  );
};
