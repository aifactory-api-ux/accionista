import type { MetaFunction } from "@remix-run/node";
import { useEffect, useState } from "react";
import { useGetLinkInterest } from "~/api/LinkInterest.api";
import CarouselHorizontal from "~/UI/molecules/CarouselHorizontal/CarouselHorizontal";
import SplashText from "~/UI/atoms/SplashText/SplashText";
// import { useStore } from "zustand";
// import TestStore from "~/store/test.store";

export const meta: MetaFunction = () => {
  return [
    { title: "Accionista - Sercor" },
    { name: "description", content: "Accionista - Sercor" },
  ];
};

export default function Index() {
  const { data, execute } = useGetLinkInterest();
  const [dataParsed, setDataParsed] = useState([]);

  useEffect(() => {
    execute({});
  }, []);

  useEffect(() => {
    if (data?.length) {
      setDataParsed(
        data?.map((item) => ({
          srcImage: item?.logo,
          link: item?.href,
          altImage: item?.title ?? "logo",
        })),
      );
    }
  }, [data]);

  return (
    <div>
      <div
        className="p-4 flex flex-col justify-center items-start gap-2"
        style={{
          backgroundImage: `url('/login-background.png')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          height: "calc(100vh - 84px - 67px)",
        }}
      >
        <h1 className=" text-5xl lg:text-[96px] font-bold ml-4  lg:ml-[86px] max-w-[658px] text-white relative">
          PORTAL ACCIONISTAS
          {
            import.meta.env.VITE_SHOW_SPLASH && (
              <SplashText
                text={import.meta.env.VITE_PRE_PROD ? "PRE-PRODUCCION" : "STAGING"}
              />
            )
          }
        </h1>
      </div>
      <div className="h-[67px] bg-white w-full flex items-center">
        <CarouselHorizontal slideClass="!h-[50px]" images={dataParsed} />
      </div>
    </div>
  );
}
