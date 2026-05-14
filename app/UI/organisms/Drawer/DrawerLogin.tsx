import { IconX } from "@tabler/icons-react";
import { useContext } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { AuthContext } from "~/contexts/ContextAuth";
import Button from "~/UI/atoms/Button/Button";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";
import Drawer from "~/UI/molecules/Drawer/Drawer";
import { DrawerLogin as DrawerLoginV2 } from "../DrawerLogin/DrawerLogin";
type DrawerLoginProps = {
  onClose: () => void;
  isOpen: boolean;
};

type FormInputs = {
  email: string;
  password: string;
};

// export const DrawerLogin = ({ onClose, isOpen }: DrawerLoginProps) => {
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<FormInputs>();

//   const { signIn, fetchLoading: isLoading, hasError } = useContext(AuthContext);

//   const onSubmit: SubmitHandler<FormInputs> = (data) => {
//     signIn({
//       email: data.email,
//       password: data.password,
//     });
//   };

//   return (
//     <Drawer onClose={onClose} isOpen={isOpen}>
//       <div className="h-full flex flex-col items-center justify-between mt-8">
//         <button type="button" onClick={onClose} className="self-end mr-4">
//           <IconX className="text-s-primary" size={28} />
//         </button>

//         <form
//           onSubmit={handleSubmit(onSubmit)}
//           className="flex flex-col items-center h-[80%] w-[80%]"
//         >
//           <div className="w-[170px] h-[60px]">
//             <a href="/">
//               <img src="/logo-black.svg" alt="logo" />
//             </a>
//           </div>
//           <div className="w-full flex flex-col items-start mt-10 mb-6">
//             <SimpleInput
//               title="Email"
//               hasError={
//                 errors.email || hasError
//                   ? {
//                       message: "Ha ocurrido un error",
//                       type: "error",
//                     }
//                   : undefined
//               }
//               disabled={isLoading}
//               {...register("email", {
//                 required: "El campo es requerido",
//                 pattern: { value: /^\S+@\S+$/i, message: "Correo invalido" },
//               })}
//             />

//             <SimpleInput
//               classes="mt-4"
//               title="Contraseña"
//               hasError={
//                 errors.password || hasError
//                   ? {
//                       message: "",
//                       type: "error",
//                     }
//                   : undefined
//               }
//               type="password"
//               disabled={isLoading}
//               {...register("password", { required: "El campo es requerido" })}
//             />

//             <Button
//               type="button"
//               disabled={isLoading}
//               style={{ padding: 0 }}
//               classes="text-s-primary text-sm mt-4"
//             >
//               ¿Olvidaste tu contraseña?
//             </Button>
//           </div>
//           <Button
//             type="submit"
//             classes="text-s-primary w-full mb-4 hover:bg-s-primary hover:text-white"
//             border
//             rounded="xl"
//             disabled={isLoading}
//           >
//             {isLoading ? "Iniciando sesión..." : `Iniciar sesión`}
//           </Button>
//           <div className="flex items-center gap-1 text-sm ">
//             <p className="text-s-primary">¿No tienes cuenta?</p>{" "}
//             <Button
//               disabled={isLoading}
//               type="button"
//               style={{ padding: 0 }}
//               classes="text-s-primary font-bold"
//             >
//               Registrarte Aqui
//             </Button>
//           </div>
//         </form>
//       </div>
//     </Drawer>
//   );
// };

export const DrawerLogin = ({ onClose, isOpen }: DrawerLoginProps) => {
  return (
    <Drawer onClose={onClose} isOpen={isOpen}>
      <DrawerLoginV2 onClose={onClose} />
    </Drawer>
  );
};
