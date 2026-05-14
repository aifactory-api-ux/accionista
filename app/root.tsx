import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
  useLocation,
  useRouteError,
} from "@remix-run/react";
import type { LinksFunction } from "@remix-run/node";
import "react-loading-skeleton/dist/skeleton.css";

import "./tailwind.css";
import "react-datepicker/dist/react-datepicker.css";

import Header from "./UI/organisms/Header/Header";
import { AuthProvider } from "./contexts/ContextAuth";
import { ClientOnly } from "remix-utils/client-only";
import { es } from "date-fns/locale/es";
import { registerLocale, setDefaultLocale } from "react-datepicker";
import { ToastContainer } from "react-toastify";
import { GoogleAnalytics } from "./components/GoogleAnalytics";

registerLocale("es", es);
setDefaultLocale("es");

const PUBLIC_ROUTES = ["/sovo-success", "/sovo-flow"];

export const links: LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export async function loader() {
  return {
    ENV: {
      PUBLIC_SECRET_KEY:
        process.env.PUBLIC_SECRET_KEY ??
        "3c9b4754f85f21a37aa7160a11e8d119408197d3",
      API_URL: process.env.API_URL ?? "https://api-stage.nectia-sercor.click",
      PRE_PROD: process.env.PRE_PROD === "true",
      PUBLIC_GOOGLE_ANALYTICS_ID: process.env.PUBLIC_GOOGLE_ANALYTICS_ID ?? "",
      NODE_ENV: process.env.NODE_ENV,
      MODE: process.env.MODE
    },
  };
}

function Document({
  children,
  envData,
  className,
}: Readonly<{
  children: React.ReactNode;
  envData: Record<string, unknown> | null;
  className: string;
}>) {
  const gaId = envData?.PUBLIC_GOOGLE_ANALYTICS_ID as string | undefined;

  return (
    <html lang="es" className={className}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.png" type="image/x-icon" />
        <Meta />
        <Links />
        {envData && (
          <script
            dangerouslySetInnerHTML={{
              __html: `window.ENV = ${JSON.stringify(envData)};`,
            }}
          />
        )}
        {gaId && <GoogleAnalytics gaId={gaId} />}
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  const location = useLocation();
  const currentPath = location.pathname;

  let envData = null;
  try {
    const data = useLoaderData<typeof loader>();
    envData = data?.ENV;
  } catch {
    // useLoaderData puede fallar en ErrorBoundary
  }

  const isPublicRoute = PUBLIC_ROUTES.includes(currentPath);

  if (isPublicRoute) {
    return (
      <Document
        envData={envData}
        className="scrollbar box-border scrollbar-thumb-s-primary scrollbar-track-white scrollbar-h-[16px] scrollbar-thumb-rounded-full scrollbar-track-rounded-full"
      >
        {children}
      </Document>
    );
  }

  return (
    <Document
      envData={envData}
      className="scrollbar scrollbar-thumb-s-primary scrollbar-track-white scrollbar-h-[16px] scrollbar-thumb-rounded-full scrollbar-track-rounded-full"
    >
      <ClientOnly fallback={null}>
        {() => (
          <AuthProvider>
            <ToastContainer position="bottom-left" theme="colored" />
            <Header currentPath={currentPath} />
            {children}
          </AuthProvider>
        )}
      </ClientOnly>
    </Document>
  );
}

export default function App() {
  return (
    <>
      <Outlet />
      <Scripts />
    </>
  );
}

export function ErrorBoundary() {
  const error = useRouteError() as { [key: string]: string };

  if (isRouteErrorResponse(error)) {
    return (
      <>
        <h1>
          {error.status} {error.statusText}
        </h1>
        <p>{error.data}</p>
      </>
    );
  }

  return (
    <>
      <h1>Error!</h1>
      <p>{error?.message ?? "Unknown error"}</p>
    </>
  );
}
