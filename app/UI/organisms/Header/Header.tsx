import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  IconHeadset,
  IconLogout,
  IconUserCircle,
  IconMenu2,
} from "@tabler/icons-react";
import Button from "~/UI/atoms/Button/Button";
import { DrawerMobile } from "../Drawer/DrawerMobile";
import { DrawerLogin } from "../Drawer/DrawerLogin";
import { AuthContext } from "~/contexts/ContextAuth";
import {
  adminMenuItems,
  brokerMenuItems,
  investorsMenuItems,
} from "~/store/navButtons";
import { Role } from "~/types";
import { ModalContact } from "../ModalContact/ModalContact";
import { useNavigate, useSearchParams } from "@remix-run/react";
import { formatEmail } from "~/utils/format-email";

const HeaderDrawer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const params = useSearchParams();
  const activationToken = params[0].get("activation-token") ?? null;
  const confirmChangePassword =
    params[0].get("confirm_change_password") ?? null;
  useEffect(() => {
    if (activationToken) {
      setIsOpen(true);
    }
    if (confirmChangePassword) {
      setIsOpen(true);
    }
  }, [activationToken, confirmChangePassword]);

  return (
    <div>
      <div className="flex items-center">
        <Button
          classes="text-white"
          onClick={() => setIsOpen(true)}
          border
          rounded="xl"
        >
          Ingresar
        </Button>
      </div>

      <DrawerLogin isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
};

type MenuItems = (
  | {
      label: string;
      href: string;
      icon: JSX.Element;
      child: undefined;
    }
  | {
      label: string;
      href: string;
      icon: JSX.Element;
      child: {
        label: string;
        href: string;
      }[];
    }
  | {
      label: string;
      href: string;
      icon: undefined;
      child: undefined;
    }
)[];
interface Props {
  currentPath: string;
}

const Header: React.FC<Props> = ({ currentPath }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [showModalContact, setShowModalContact] = useState(false);
  const [showModalUser, setShowModalUser] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const modalUserRef = React.useRef<HTMLDivElement>(null);

  const { currentUser, logout, isLogged } = useContext(AuthContext);

  const toggleDrawer = () => {
    setIsOpen(!isOpen);
  };

  const handleClickLogout = () => {
    logout();
    setShowModalUser(false);
  };

  useEffect(() => {
    setIsMobile(window.innerWidth <= 768);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalUserRef.current &&
        !modalUserRef.current.contains(event.target as Node) &&
        showModalUser
      ) {
        setShowModalUser(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showModalUser]);

  const currentMenuItems = useMemo(() => {
    const menuItems: Record<string, MenuItems> = {
      [Role.ADMINISTRADOR]: adminMenuItems,
      [Role.CORREDOR]: brokerMenuItems,
      [Role.ACCIONISTA]: investorsMenuItems,
    };

    return menuItems[currentUser.user.rol] ?? [];
  }, [currentUser.user.rol]);

  return (
    <div className="relative h-[84px]">
      <DrawerMobile
        menuItems={currentMenuItems}
        isOpen={isOpen}
        onClose={toggleDrawer}
      />
      {/* // Inicio del Header */}
      <div
        className={
          "bg-[#134A80] transition-all duration-300 h-[84px] fixed top-0 w-full z-100"
        }
      >
        <div
          style={{ margin: "0 auto" }}
          className={
            "flex items-center justify-between px-[16px] sm:px-[67px] h-full "
          }
        >
          {!currentPath.includes("/dashboard") ? (
            <div className="mr-[8px]">
              <Button href="/">
                <img src="/logo.svg" alt="logo" />
              </Button>
            </div>
          ) : (
            <div className="mr-[8px] flex">
              {isMobile && (
                <Button onClick={toggleDrawer}>
                  <IconMenu2 className="text-white" size={24} />
                </Button>
              )}
              <Button href="/dashboard">
                <img
                  className="w-[100px] lg:w-[159px] h-[36px]  lg:h-[58px]"
                  src="/logo.svg"
                  alt="logo"
                />
              </Button>
            </div>
          )}
          {!currentPath.includes("/dashboard") ? (
            <div className="ml-[31px] flex gap-4 sm:gap-[38px] items-center">
              <HeaderDrawer />
            </div>
          ) : (
            <div className="flex items-center">
              <Button
                classes="text-white"
                onClick={() => setShowModalContact(!showModalContact)}
              >
                <IconHeadset size={24} />
                <p className="hidden sm:block">Contacto</p>
              </Button>
              <div className="w-[1px] h-[24px] bg-white text-white" />
              <Button
                classes="cursor-pointer"
                onClick={() => setShowModalUser(!showModalUser)}
              >
                <IconUserCircle className="text-white" size={24} />
                <p className="hidden sm:block text-white">
                  {currentUser.user.rol === Role.ADMINISTRADOR && (
                    <span>Administrador: </span>
                  )}
                  {currentUser.user.rol === Role.AUDITOR && (
                    <span>Auditor: </span>
                  )}
                  <span className="font-bold">{currentUser.user.fullName}</span>
                </p>
              </Button>
            </div>
          )}
        </div>
      </div>
      {/* // Fin del Header */}
      {isLogged && (
        <ModalContact
          isOpen={showModalContact}
          onClose={() => setShowModalContact(false)}
        />
      )}
      <div
        ref={modalUserRef}
        className={`${
          showModalUser ? " max-h-[100%]" : "max-h-[0%] opacity-0"
        } z-101 fixed top-20 right-5 h-max border-1 overflow-y-auto border-[#E5E7EB] bg-white rounded-2xl transition-all duration-200 overflow-hidden flex flex-col justify-center`}
      >
        <div className="py-4 px-8 flex flex-col gap-2">
          <p className="text-lg text-[#111928] font-[700]">
            {currentUser.user.fullName}
          </p>
          <p className="text-lg text-[#6B7280] font-[400]">
            {formatEmail(currentUser.user.email) || "-"}
          </p>
        </div>
        <div className="h-[1px] w-full bg-[#E5E7EB]" />
        {currentUser.user.rol !== Role.ADMINISTRADOR &&
          currentUser.user.rol !== Role.AUDITOR && (
          <div className="py-2 px-4">
            <Button
              onClick={() => {
                if (currentUser.user.rol === Role.CORREDOR) {
                  navigate("/dashboard/datos-del-apoderado");
                } else {
                  navigate("/dashboard/datos-del-accionista");
                }

                setShowModalUser(false);
              }}
              classes="text-[#6B7280] px-0 cursor-pointer"
            >
              {currentUser.user.rol === Role.CORREDOR
                ? "Datos apoderado"
                : "Datos del accionista"}
            </Button>
          </div>
        )}

        {currentUser.user.rol === Role.ADMINISTRADOR && (
          <div className="py-2 px-4">
            <Button
              onClick={() => {
                navigate("/dashboard/datos-del-administrador");
                setShowModalUser(false);
              }}
              classes="text-[#6B7280] px-0 cursor-pointer"
            >
              Datos administrador
            </Button>
          </div>
        )}

        <div className="h-[1px] w-full bg-[#E5E7EB]" />
        <div className="py-2 px-4">
          <Button
            onClick={() => {
              navigate("/dashboard/cambiar-contrasena");
              setShowModalUser(false);
            }}
            classes="text-[#6B7280] px-0 cursor-pointer"
          >
            Cambiar contraseña
          </Button>
        </div>
        <div className="h-[1px] w-full bg-[#E5E7EB]" />
        <div className="py-2 px-4">
          <Button
            onClick={handleClickLogout}
            classes="w-full text-[#6B7280] px-0"
          >
            <div className="w-full flex items-center justify-between">
              <p>Cerrar sesión</p>
              <IconLogout color="#134A80" size={24} />
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(Header);
