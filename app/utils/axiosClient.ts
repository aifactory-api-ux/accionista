import axios from "axios";
import { toast } from "react-toastify";
import { CustomToast } from "~/UI/molecules/Toast/CustomToast";

export const axiosClient = axios.create({
  headers: {
    "Content-Type": "application/json",
    "X-API-KEY": import.meta.env.VITE_API_KEY
  },
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const statusCode = error.response.data.statusCode;
    const message = error.response.data.message;

    if (statusCode === 500 && message === "Internal server error") {
      toast.error(
        CustomToast({
          title: "Acceso bloqueado",
          message:
            "Has superado el número máximo de intentos permitidos. Por tu seguridad, la cuenta permanecerá bloqueada durante 24 horas. Inténtalo de nuevo pasado ese tiempo.",
        }),
        {
          style: {
            width: "400px",
            backgroundColor: "#c81e1e",
          },
          autoClose: 5000,
        },
      );
    }
    throw error;
  },
);
