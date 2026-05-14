import {
  useCreateEnlistment,
  useFinishEnlistment,
  useGetEnlistment,
  useGetQRSovo,
  useGetSovoSession,
  usePostCallback,
  useVerifyEmail,
  useVerifyRut,
} from "~/api";

export const useRegisterFlow = () => {
  const verifyRut = useVerifyRut();
  const qrSovo = useGetQRSovo();
  const verifyEmail = useVerifyEmail();
  const createEnlistment = useCreateEnlistment();
  const getEnlistment = useGetEnlistment();
  const finishEnlistment = useFinishEnlistment();
  const getSovoSession = useGetSovoSession();
  const postCallback = usePostCallback();
  return {
    verifyRut,
    verifyEmail,
    postCallback,
    emailState: {
      isConsulted: verifyEmail.success || verifyEmail.error,
      isLoading: verifyEmail.loading,
      isExist: !!verifyEmail.data?.existEmail,
      hasEmail: !!verifyEmail.data?.hasEmail,
      currentEmail: verifyEmail.data?.email,
    },
    qrSovo,
    qrSovoState: {
      ...(qrSovo?.data || {}),
      isLoading: qrSovo.loading,
    },
    getSovoSession,
    rutStates: {
      isLoading: verifyRut.loading,
      isConsulted: verifyRut.success || verifyRut.error,
      isExist: !verifyRut.error || verifyRut.data?.userExist,
      isUserExist: !!verifyRut?.data?.userExist,
      HasUserFolio: !!verifyRut?.data?.userHasFolio,
      isUserRegistered: getEnlistment?.data?.status === "finished",
      isForeigner: verifyRut.data?.userHasForeign,
      error: verifyRut.error,
      errorData: verifyRut.errorData,
    },
    createEnlistment,
    enlistmentState: {
      isLoading: createEnlistment.loading,
      isConsulted: createEnlistment.success || createEnlistment.error,
    },
    getEnlistment,
    getEnlistmentState: {
      isLoading: getEnlistment.loading,
      isConsulted: getEnlistment.success || getEnlistment.error,
      data: getEnlistment.data,
    },
    finishEnlistment,
    finishEnlistmentState: {
      isLoading: finishEnlistment.loading,
      isConsulted: finishEnlistment.success || finishEnlistment.error,
      data: finishEnlistment.data,
    },
  };
};
