import type { MetaFunction } from "@remix-run/node";
import { useNavigate } from "@remix-run/react";
import {
  IconCalendarDollar,
  IconCalendarUser,
  IconHelp,
  IconFileInvoice,
  IconStar,
} from "@tabler/icons-react";
import { useContext, useEffect, useState } from "react";
import { useSkipReminders } from "~/api/Users.api";
import { AuthContext } from "~/contexts/ContextAuth";
import { Role } from "~/types";
import AnnouncementsCard from "~/UI/atoms/Card/AnnouncementsCard";
import { ModalChangePassword } from "~/UI/organisms/ModalChangePassword/ModalChangePassword";
// import { useStore } from "zustand";
// import TestStore from "~/store/test.store";

const Cards = [
  {
    id: 1,
    title: "REVISA AQUÍ LAS",
    subTitle: "Comunicaciones enviadas al accionista",
    icon: null,
    href: "/dashboard/comunicaciones-enviadas-al-accionista",
    backgroundImage:
      "/announcementsBackgrounds/comunicaciones-enviadas-al-accionista.svg",
  },
  {
    id: 2,
    title: "Fecha de pago de dividendo",
    subTitle: "",
    icon: <IconCalendarDollar color="#FFFFFF" size={40} />,
    href: "/dashboard/fecha-de-pago-de-dividendo",
    backgroundImage: "/announcementsBackgrounds/fecha-de-pago-de-dividendo.svg",
  },
  {
    id: 3,
    title: "Fecha de junta de accionista",
    subTitle: "",
    icon: <IconCalendarUser color="#FFFFFF" size={40} />,
    href: "/dashboard/fecha-de-junta-de-accionista",
    backgroundImage:
      "/announcementsBackgrounds/fecha-de-junta-de-accionista.svg",
  },
  {
    id: 4,
    title: "Link de interés",
    subTitle: "",
    icon: <IconStar color="#FFFFFF" size={40} />,
    href: "/dashboard/links-de-interes",
    backgroundImage: "/announcementsBackgrounds/links-de-interes.svg",
  },
  {
    id: 5,
    title: "Hechos esenciales",
    subTitle: "",
    icon: <IconFileInvoice color="#FFFFFF" size={40} />,
    href: "/dashboard/hechos-esenciales",
    backgroundImage: "/announcementsBackgrounds/hechos-esenciales.svg",
  },
  {
    id: 6,
    title: "Preguntas frecuentes",
    subTitle: "",
    icon: <IconHelp color="#FFFFFF" size={40} />,
    href: "/dashboard/preguntas-frecuentes",
    backgroundImage: "/announcementsBackgrounds/preguntas-frecuentes.svg",
  },
];

export const meta: MetaFunction = () => {
  return [
    { title: "Bienvenido!" },
    { name: "description", content: "Dashboard" },
  ];
};

export default function App() {
  const skipReminder = useSkipReminders();
  const navigate = useNavigate();
  const {
    currentUser,
    isOpenModalChangePassword,
    setIsOpenModalChangePassword,
  } = useContext(AuthContext);

  const handleClickChangePassword = () => {
    const reminders = currentUser.user.reminders || 0;
    if (reminders > 0) {
      skipReminder.execute({});
    }
    setIsOpenModalChangePassword(false);
    navigate("/dashboard/cambiar-contrasena");
  };

  const handleCloseModalChangePassword = () => {
    skipReminder.execute({});
    setIsOpenModalChangePassword(false);
  };

  return (
    <div className="py-14 lg:px-8 px-[16px]   flex flex-col justify-center items-center">
      <div className="w-full flex flex-col justify-center items-start">
        <p className="text-center md:text-left md:text-4xl text-2xl text-[#134A80] font-[700] mb-8 w-full">
          Bienvenido{" "}
          {currentUser?.user.rol === Role.ADMINISTRADOR && "Administrador"}{" "}
          {currentUser.user.fullName}
        </p>
        <div className="flex justify-start flex-wrap lg:gap-5 md:gap-3 w-full gap-[24px]">
          {Cards.map((card, index) => (
            <AnnouncementsCard
              key={card.id}
              title={card.title}
              subTitle={card.subTitle}
              icon={card.icon}
              href={card.href}
              backgroundImage={card.backgroundImage}
              applyFilter
              classes={index === 0 ? "w-[97%]" : "md:w-[48%] sm:w-full"}
            />
          ))}
        </div>
        <ModalChangePassword
          isOpen={isOpenModalChangePassword}
          onClose={
            (currentUser?.user?.reminders || 0) === 0
              ? undefined
              : handleCloseModalChangePassword
          }
          onChangePassword={handleClickChangePassword}
        />
      </div>
    </div>
  );
}
