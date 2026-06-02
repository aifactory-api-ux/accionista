import { LoginForm, RegisterMainForm } from "./components/Forms";
import { SubmitHandler } from "react-hook-form";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "~/contexts/ContextAuth";
import { ForgotPasswordMainForm } from "./components/Forms/ForgotPasswordForm";
import { LoginAdminForm } from "./components/Forms/LoginAdminForm";
import { LoginAuditorForm } from "./components/Forms/LoginAuditorForm";
import { useLocation, useNavigate, useSearchParams } from "@remix-run/react";
import { ModalChangePassword } from "../ModalChangePassword/ModalChangePassword";

type DrawerLoginProps = {
  onClose: () => void;
};

type FormInputs = {
  rut: string;
  rut2?: string;
  password: string;
  type: string;
};

export const DrawerLogin = ({ onClose }: DrawerLoginProps) => {
  const {
    signIn,
    fetchLoading: isLoading,
    hasError,
    reset,
    isAdmin,
    isAuditor,
    authError,
  } = useContext(AuthContext);

  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [forgotPasswordFlow, setForgotPasswordFlow] = useState(false);
  const [currentUserType, setCurrentUserType] = useState("accionista");
  const [rut, setRut] = useState("");
  const params = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const activationToken = params[0].get("activation-token") ?? null;
  const rut2 = params[0].get("rut2") ?? null;

  const needsPasswordChange = params[0].get("needs_password_change") === "true";
  const [isOpenModalMigratePassword, setIsOpenModalMigratePassword] =
    useState(false);
  const onClickRegister = () => {
    setShowRegisterForm(true);
  };

  const onLoginSubmit: SubmitHandler<FormInputs> = (data) => {
    signIn({
      rut: data.rut.replace(/\./g, ""),
      rut2: data.rut2?.replace(/\./g, ""),
      type: data.type,
      password: data.password,
    });
  };

  const handleCloseRegisterForm = () => {
    setShowRegisterForm(false);
    setForgotPasswordFlow(false);
    setCurrentUserType(currentUserType);
    reset();
    setRut("");
  };

  const handleClickChangePassoword = () => {
    const isCorredor = !!rut2;
    const searchParams = new URLSearchParams(location.search);
    searchParams.delete("needs_password_change");
    searchParams.append("confirm_change_password", "true");
    navigate({ search: searchParams.toString() }, { replace: true });
    setForgotPasswordFlow(false);
    setShowRegisterForm(true);
    setIsOpenModalMigratePassword(false);
    if (isCorredor) {
      setCurrentUserType("corredor");
    } else {
      setCurrentUserType("accionista");
    }
  };

  const onClickForgotPassword = () => {
    setForgotPasswordFlow(true);
    setCurrentUserType(currentUserType);
    setShowRegisterForm(false);
    reset();
  };

  const handleRedirectToRegister = ({ rut }: { rut?: string }) => {
    setRut(rut ?? "");

    setShowRegisterForm(true);
    setForgotPasswordFlow(false);
    setCurrentUserType(currentUserType);
    reset();
  };

  useEffect(() => {
    if (activationToken) {
      setShowRegisterForm(true);
      rut2 && setCurrentUserType("corredor");
    }
  }, [activationToken]);

  useEffect(() => {
    if (needsPasswordChange) {
      setIsOpenModalMigratePassword(true);
      onClose();
    }
  }, [needsPasswordChange]);

  if (isAdmin) {
    return (
      <div className="h-full min-h-[850px] overflow-auto scrollbar-thin">
        <LoginAdminForm
          onSubmit={signIn}
          onClose={onClose}
          hasError={hasError}
          isLoading={isLoading}
        />
      </div>
    );
  }

  if (isAuditor) {
    return (
      <div className="h-full min-h-[850px] overflow-auto scrollbar-thin">
        <LoginAuditorForm
          onSubmit={signIn}
          onClose={onClose}
          hasError={hasError}
          isLoading={isLoading}
        />
      </div>
    );
  }

  return (
    <div className="h-full min-h-[850px] overflow-auto scrollbar-thin">
      {showRegisterForm ? (
        <RegisterMainForm
          rut={rut}
          changeUserType={(value: string) => {
            setCurrentUserType(value);
          }}
          userType={currentUserType}
          onClose={handleCloseRegisterForm}
        />
      ) : forgotPasswordFlow ? (
        <ForgotPasswordMainForm
          onClose={() => setForgotPasswordFlow(false)}
          userType={currentUserType}
          redirectToRegister={handleRedirectToRegister}
        />
      ) : (
        <LoginForm
          authError={authError}
          userType={currentUserType}
          onClickForgotPassword={onClickForgotPassword}
          onChangeTab={(value) => {
            setCurrentUserType(value);
          }}
          hasError={hasError}
          onClose={onClose}
          isLoading={isLoading}
          onSubmit={onLoginSubmit}
          onClickRegister={onClickRegister}
        />
      )}
      <ModalChangePassword
        isApoderado={currentUserType === "corredor"}
        onChangePassword={handleClickChangePassoword}
        isOpen={isOpenModalMigratePassword}
      />
    </div>
  );
};
