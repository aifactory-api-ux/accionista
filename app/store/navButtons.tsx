import {
  IconFileCertificate,
  IconFileInvoice,
  IconHelp,
  IconHome,
  IconMessage2Question,
  IconStar,
  IconUserDollar,
  IconUserSearch,
} from "@tabler/icons-react";

export const investorsMenuItems = [
  {
    label: "Inicio",
    href: "/dashboard",
    icon: <IconHome size={24} />,
  },
  {
    label: "Consultas",
    href: "/dashboard/consultas",
    defaultCollapsed: true,
    icon: <IconMessage2Question size={24} />,
    child: [
      {
        label: "Consulta de saldos",
        href: "/dashboard/consultas/consulta-de-saldos",
      },
      {
        label: "Consulta de dividendos",
        href: "/dashboard/consultas/consulta-de-dividendos",
      },
      {
        label: "Situación legal de las acciones",
        href: "/dashboard/consultas/situacion-legal-de-las-acciones",
      },
      {
        label: "Consulta de ubicación de los títulos",
        href: "/dashboard/consultas/consulta-de-ubicacion-de-los-titulos",
      },
    ],
  },
  {
    label: "Certificados",
    href: "/dashboard/certificados",
    icon: <IconFileCertificate size={24} />,
    child: [
      {
        label: "Certificado de saldos",
        href: "/dashboard/certificados/certificado-de-saldos",
      },
      {
        label: "Certificado de dividendos",
        href: "/dashboard/certificados/certificado-de-dividendos",
      },
      {
        label: "Certificado de inversión para patente municipal",
        href: "/dashboard/certificados/certificado-de-inversion-para-patente-municipal",
      },
      {
        label: "Certificado tributario",
        href: "/dashboard/certificados/certificado-tributario",
      },
      {
        label: "Certificado tributario inversiones nuevo 57 bis",
        href: "/dashboard/certificados/certificado-tributario-inversiones-nuevo-57-bis",
      },
    ],
  },
  {
    label: "Datos del accionista",
    href: "/dashboard/datos-del-accionista",
    icon: <IconUserDollar size={24} />,
  },
  {
    label: "",
    href: "",
  },
  {
    label: "Hechos esenciales",
    href: "/dashboard/hechos-esenciales",
    icon: <IconFileInvoice size={24} />,
  },
  {
    label: "Preguntas frecuentes",
    href: "/dashboard/preguntas-frecuentes",
    icon: <IconHelp size={24} />,
  },
  {
    label: "Links de interés",
    href: "/dashboard/links-de-interes",
    icon: <IconStar size={24} />,
  },
];

export const brokerMenuItems = [
  {
    label: "Inicio",
    href: "/dashboard",
    icon: <IconHome size={24} />,
  },
  {
    label: "Consultas accionistas",
    href: "/dashboard/consultas-accionistas",
    icon: <IconUserSearch size={24} />,
  },
  {
    label: "Consultas apoderado",
    href: "/dashboard/consultas-apoderado",
    defaultCollapsed: true,
    icon: <IconMessage2Question size={24} />,
    child: [
      {
        label: "Cartola de movimientos y saldos",
        href: "/dashboard/consultas-apoderado/cartola-de-movimientos-y-saldos",
      },
      {
        label: "Consulta de saldos",
        href: "/dashboard/consultas-apoderado/consulta-de-saldos",
      },
      {
        label: "Consulta de dividendos",
        href: "/dashboard/consultas-apoderado/consulta-de-dividendos",
      },
      {
        label: "Situación legal de las acciones",
        href: "/dashboard/consultas-apoderado/situacion-legal-de-las-acciones",
      },
      {
        label: "Consulta de ubicación de los títulos",
        href: "/dashboard/consultas-apoderado/consulta-de-ubicacion-de-los-titulos",
      },
    ],
  },
  {
    label: "Certificados",
    href: "/dashboard/certificados-apoderado",
    icon: <IconFileCertificate size={24} />,
    child: [
      {
        label: "Certificado de saldos",
        href: "/dashboard/certificados-apoderado/certificado-de-saldos",
      },
      {
        label: "Certificado de dividendos",
        href: "/dashboard/certificados-apoderado/certificado-de-dividendos",
      },
      {
        label: "Certificado de inversión para patente municipal",
        href: "/dashboard/certificados-apoderado/certificado-de-inversion-para-patente-municipal",
      },
      {
        label: "Certificado tributario",
        href: "/dashboard/certificados-apoderado/certificado-tributario",
      },
      {
        label: "Certificado tributario inversiones nuevo 57 bis",
        href: "/dashboard/certificados-apoderado/certificado-tributario-inversiones-nuevo-57-bis",
      },
    ],
  },
  {
    label: "Datos del apoderado",
    href: "/dashboard/datos-del-apoderado",
    icon: <IconUserDollar size={24} />,
  },
  {
    label: "",
    href: "",
  },
  {
    label: "Hechos esenciales",
    href: "/dashboard/hechos-esenciales",
    icon: <IconFileInvoice size={24} />,
  },
  {
    label: "Preguntas frecuentes",
    href: "/dashboard/preguntas-frecuentes",
    icon: <IconHelp size={24} />,
  },
  {
    label: "Links de interés",
    href: "/dashboard/links-de-interes",
    icon: <IconStar size={24} />,
  },
];

export const adminMenuItems = [
  {
    label: "Inicio",
    href: "/dashboard",
    icon: <IconHome size={24} />,
  },
  {
    label: "Consultas accionistas",
    href: "/dashboard/admin/consultas-accionistas",
    icon: <IconUserSearch size={24} />,
  },
  {
    label: "Consultas apoderado",
    href: "/dashboard/admin/consultas-apoderado",
    icon: <IconUserSearch size={24} />,
  },
  {
    label: "Mantenedor",
    href: "/dashboard/mantenedor",
    defaultCollapsed: true,
    icon: <IconFileCertificate size={24} />,
    child: [
      {
        label: "Hechos Esenciales",
        href: "/dashboard/mantenedor/hechos-esenciales",
      },
      {
        label: "Fecha de pago dividendos",
        href: "/dashboard/mantenedor/fecha-de-pago-dividendos",
      },
      {
        label: "Fecha de junta accionista",
        href: "/dashboard/mantenedor/fecha-de-junta-accionista",
      },
      {
        label: "Solicitud modificación ficha",
        href: "/dashboard/mantenedor/solicitud-modif-ficha-accionista",
      },
      {
        label: "Solicitudes de enrolamiento",
        href: "/dashboard/mantenedor/solicitudes-de-enrolamiento",
      },
      {
        label: "Parámetros",
        href: "/dashboard/mantenedor/parametros",
      },
      {
        label: "Usuarios",
        href: "/dashboard/mantenedor/usuarios",
      },
      {
        label: "Reporte administrativo",
        href: "/dashboard/mantenedor/reporte-administrativo",
      },
      {
        label: "Comunicados al accionista",
        href: "/dashboard/mantenedor/comunicados-al-accionista",
      },
      {
        label: "Control Liberación Certificados",
        href: "/dashboard/mantenedor/control-liberacion-certificados",
      },
    ],
  },
  {
    label: "Datos administrador",
    href: "/dashboard/datos-del-administrador",
    icon: <IconUserDollar size={24} />,
  },
  {
    label: "",
    href: "",
  },
  {
    label: "Hechos esenciales",
    href: "/dashboard/hechos-esenciales",
    icon: <IconFileInvoice size={24} />,
  },
  {
    label: "Preguntas frecuentes",
    href: "/dashboard/preguntas-frecuentes",
    icon: <IconHelp size={24} />,
  },
  {
    label: "Links de interés",
    href: "/dashboard/links-de-interes",
    icon: <IconStar size={24} />,
  },
];

export const auditorMenuItems = [
  {
    label: "Inicio",
    href: "/dashboard",
    icon: <IconHome size={24} />,
  },
  {
    label: "Consultas accionistas",
    href: "/dashboard/consultas-accionistas",
    icon: <IconUserSearch size={24} />,
  },
  {
    label: "Consultas apoderado",
    href: "/dashboard/consultas-apoderado",
    icon: <IconUserSearch size={24} />,
  },
  {
    label: "Mantenedor",
    href: "/dashboard/mantenedor",
    defaultCollapsed: true,
    icon: <IconFileCertificate size={24} />,
    child: [
      {
        label: "Reporte administrativo",
        href: "/dashboard/mantenedor/reporte-administrativo",
      },
    ],
  },
  {
    label: "",
    href: "",
  },
  {
    label: "Hechos esenciales",
    href: "/dashboard/hechos-esenciales",
    icon: <IconFileInvoice size={24} />,
  },
  {
    label: "Preguntas frecuentes",
    href: "/dashboard/preguntas-frecuentes",
    icon: <IconHelp size={24} />,
  },
  {
    label: "Links de interés",
    href: "/dashboard/links-de-interes",
    icon: <IconStar size={24} />,
  },
];
