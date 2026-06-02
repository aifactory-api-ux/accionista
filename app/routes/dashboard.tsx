import { Outlet, useLocation } from "@remix-run/react";
import { useContext, useEffect, useMemo, useState } from "react";
import { IconChevronRight } from "@tabler/icons-react";
import { Button } from "~/UI/atoms/Button/Buttons.components";
import {
  adminMenuItems,
  auditorMenuItems,
  brokerMenuItems,
  investorsMenuItems,
} from "~/store/navButtons";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import "../UI/dashboard.styles.css";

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

export function Dashboard() {
  const location = useLocation();
  const currentPath = location.pathname.replace(/\/$/, "");

  const [isClicked, setIsClicked] = useState(false);
  const [scroll, setScroll] = useState(0);
  const [expand, setExpand] = useState<{ [key: string]: boolean }>({
    Consultas: true,
  });
  const [isMobile, setIsMobile] = useState(true);
  const { currentUser } = useContext(AuthContext);
  const isAdminPrincipal = currentUser.user.principal;
  const handleClick = (ev: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if ((ev.target as HTMLElement).id === "spandable") {
      setIsClicked(!isClicked);
    }
  };

  const onScroll = () => {
    if (window.scrollY > 0) {
      setScroll(window.scrollY);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    if (!isMobile) {
      window.removeEventListener("scroll", onScroll);
      window.addEventListener("scroll", onScroll);
      return () => window.removeEventListener("scroll", onScroll);
    }
  }, [isMobile]);

  useEffect(() => {
    const currentPathDivision = currentPath.split("/")[2];
    const hasChild = investorsMenuItems.find(
      (item) => item.label.toLowerCase() === currentPathDivision,
    )?.child;

    if (
      !isMobile &&
      currentPathDivision &&
      hasChild &&
      (expand[currentPathDivision] === undefined ||
        expand[currentPathDivision] === false)
    ) {
      setIsClicked(true);
      setExpand({ ...expand, [currentPathDivision]: true });
    }
  }, [currentPath, isMobile]);

  const currentMenuItems = useMemo(() => {
    const menuItems: Record<string, MenuItems> = {
      [Role.ADMINISTRADOR]: adminMenuItems,
      [Role.CORREDOR]: brokerMenuItems,
      [Role.ACCIONISTA]: investorsMenuItems,
      [Role.AUDITOR]: auditorMenuItems,
    };

    return menuItems[currentUser.user.rol] ?? [];
  }, [currentUser.user.rol]);

  const isCorredor = currentUser.user.rol === Role.CORREDOR;
  const isUserCorredor = !!currentUser.user.is_corredor;

  const onClickExpand = (label: string) => {
    setExpand({
      ...expand,
      [label]: !expand[label],
    });

    if (!isClicked) {
      setIsClicked(!isClicked);
    }
  };

  return (
    <div
      className="flex flex-col h-[calc(100vh-84px)] overflow-y-auto scrollbar-thin bg-[#F3F4F6]"
      onMouseDownCapture={(ev) => handleClick(ev)}
    >
      <div className="flex items-start h-full">
        {!isMobile && (
          <div
            className={`${
              isClicked ? "w-[300px] overflow-y-auto " : "w-[62px]"
            }  z-50 ${
              scroll > 5 ? "-translate-y-[12%]" : "translate-y-[0%]"
            } transition-all duration-200 bg-white h-full max-h-[calc(100vh-84px)]  scrollbar-thin`}
          >
            <div
              id="spandable"
              className={
                "text-[#323232] flex flex-col items-start gap-4 pt-4 pb-8 px-2 transition-all duration-200 h-full"
              }
            >
              {currentMenuItems.map((item, index) => {
                const isExpanded =
                  expand[item.label.toLowerCase()] ?? item?.defaultCollapsed;

                const isConsultasAccionistaOption =
                  item.href === "/dashboard/consultas-accionistas";

                if (
                  !isUserCorredor &&
                  isCorredor &&
                  isConsultasAccionistaOption
                ) {
                  return null; // Skip rendering this item
                }

                return item.label ? (
                  <div key={`${index}-${item.label}`} className="w-full">
                    {item.child ? (
                      <div className="buttons">
                        <Button
                          onClick={() => {
                            onClickExpand(item.label.toLowerCase());
                          }}
                          rounded="xl"
                          classes={`${
                            currentPath === item.href
                              ? "bg-[#134A80] text-white"
                              : "text-[#134a80]"
                          } ${
                            isClicked ? "w-full" : "w-full pl-0 pr-0"
                          } buttom-container`}
                        >
                          {!isClicked && (
                            <div className="tooltip">{item.label}</div>
                          )}
                          <div className="flex items-center w-[100%] overflow-hidden">
                            <span
                              className={`${
                                !isClicked ? "ml-[10px]" : ""
                              } transition-all duration-50 text-nowrap ${
                                currentPath === item.href
                                  ? "text-white"
                                  : "text-s-primary"
                              } font-[500]`}
                            >
                              {item.icon}
                            </span>
                            <p
                              className={`${
                                !isClicked ? "ml-8" : "ml-4"
                              } transition-all duration-50 text-nowrap ${
                                currentPath === item.href
                                  ? "text-white"
                                  : "text-[#1F2A37]"
                              } font-[500]`}
                            >
                              {item.label}
                            </p>
                          </div>
                          <div
                            className={`${
                              !isClicked ? "hidden" : "overflow-hidden"
                            }`}
                          >
                            <IconChevronRight
                              className={`${
                                isExpanded && "rotate-90"
                              } transition-all duration-200`}
                              size={32}
                            />
                          </div>
                        </Button>
                        <div
                          style={{
                            maxHeight:
                              isExpanded && isClicked ? `1000px` : "0px",
                          }}
                          className={`transition-all duration-200 overflow-hidden  pl-12 flex flex-col items-start`}
                        >
                          {item.child.map((item, index) => {
                            const superAdminOptions = [
                              "/dashboard/mantenedor/parametros",
                              "/dashboard/mantenedor/control-liberacion-certificados",
                            ];

                            const isAdminOptions = superAdminOptions.includes(
                              item.href,
                            );

                            if (!isAdminPrincipal && isAdminOptions) {
                              return null; // Skip rendering this item
                            }
                            return (
                              <Button
                                key={`${index}-${item.label}`}
                                href={item.href}
                                rounded="xl"
                                classes={`${
                                  currentPath === item.href
                                    ? "bg-[#134A80] text-white"
                                    : "text-[#1F2A37]"
                                } ${isClicked ? "w-full" : "w-[24px] px-0"}`}
                              >
                                <div className="flex items-center w-[100%]">
                                  <p
                                    className={`${
                                      !isClicked ? "ml-8" : ""
                                    } transition-all duration-50 text-start font-[500]`}
                                  >
                                    {item.label}
                                  </p>
                                </div>
                              </Button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <Button
                        href={item.href}
                        rounded="xl"
                        classes={`${
                          currentPath === item.href
                            ? "bg-[#134A80] text-white"
                            : "text-[#134a80]"
                        } ${
                          isClicked ? "w-full" : "w-full pl-0 pr-0"
                        } buttom-container`}
                      >
                        {!isClicked && (
                          <div className="tooltip">{item.label}</div>
                        )}
                        <div className="flex items-center w-[100%] overflow-hidden">
                          <span
                            className={`${
                              !isClicked ? "ml-[10px]" : ""
                            } transition-all duration-50 text-nowrap ${
                              currentPath === item.href
                                ? "text-white"
                                : "text-s-primary"
                            } font-[500]`}
                          >
                            {item.icon}
                          </span>
                          <p
                            className={`${
                              !isClicked ? "ml-8" : "ml-4"
                            } transition-all duration-50 text-nowrap ${
                              currentPath === item.href
                                ? "text-white"
                                : "text-[#1F2A37]"
                            } font-[500]`}
                          >
                            {item.label}
                          </p>
                        </div>
                      </Button>
                    )}
                  </div>
                ) : (
                  <div
                    key={`divider-${index + 1}`}
                    className="h-0.5 w-full bg-[#E0E0E0]"
                  />
                );
              })}
              <div className="h-20" />
            </div>
          </div>
        )}
        <div
          className={
            !isMobile
              ? `${
                  isClicked ? "w-[calc(100%-300px)]" : "w-[calc(100%-63px)]"
                } h-full transition-all duration-200 overflow-y-auto scrollbar-thin`
              : "w-full"
          }
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return <Dashboard />;
}
