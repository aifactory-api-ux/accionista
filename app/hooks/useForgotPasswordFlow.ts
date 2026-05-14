import {
  useCallbackRecoveryPassword,
  useResetAdminPassword,
  useResetPassword,
  useVerifyOTPRecoveryPassword,
  useVerifyRutRecoveryPassword,
} from "~/api";

export const useForgotPassWordFlow = () => {
  const verifyRut = useVerifyRutRecoveryPassword();
  const callbackRecoveryPassword = useCallbackRecoveryPassword();
  const verifyOTPRecoveryPassword = useVerifyOTPRecoveryPassword();
  const resetPassword = useResetPassword();
  const resetAdminPassword = useResetAdminPassword();
  return {
    verifyRut,
    resetPassword,
    callbackRecoveryPassword,
    verifyOTPRecoveryPassword,
    userExist: verifyRut.data?.exist && verifyRut.data?.hasAccount,
    resetAdminPassword,
  };
};
