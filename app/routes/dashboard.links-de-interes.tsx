import { useEffect, useState } from "react";
import { useGetLinkInterest } from "~/api/LinkInterest.api";
import AnnouncementsCard from "~/UI/atoms/Card/AnnouncementsCard";
import CarouselHorizontal from "~/UI/molecules/CarouselHorizontal/CarouselHorizontal";
const Logos = [
  {
    srcImage: "/linksBackgrounds/logos/abastible.svg",
    link: "#",
    altImage: "Abastible",
  },
  {
    srcImage: "/linksBackgrounds/logos/antarchile.svg",
    link: "#",
    altImage: "Antarchile",
  },
  {
    srcImage: "/linksBackgrounds/logos/bat.svg",
    link: "#",
    altImage: "Bat",
  },
  {
    srcImage: "/linksBackgrounds/logos/campos_chilenos.svg",
    link: "#",
    altImage: "Campos chilenos",
  },
  {
    srcImage: "/linksBackgrounds/logos/cencosud.svg",
    link: "#",
    altImage: "Cencosud",
  },
  {
    srcImage: "/linksBackgrounds/logos/colbun.svg",
    link: "#",
    altImage: "Colbun",
  },
  {
    srcImage: "/linksBackgrounds/logos/campos_chilenos.svg",
    link: "#",
    altImage: "Campos chilenos",
  },
  {
    srcImage: "/linksBackgrounds/logos/cencosud.svg",
    link: "#",
    altImage: "Cencosud",
  },
  {
    srcImage: "/linksBackgrounds/logos/colbun.svg",
    link: "#",
    altImage: "Colbun",
  },
  {
    srcImage: "/linksBackgrounds/logos/campos_chilenos.svg",
    link: "#",
    altImage: "Campos chilenos",
  },
  {
    srcImage: "/linksBackgrounds/logos/cencosud.svg",
    link: "#",
    altImage: "Cencosud",
  },
  {
    srcImage: "/linksBackgrounds/logos/colbun.svg",
    link: "#",
    altImage: "Colbun",
  },
  {
    srcImage: "/linksBackgrounds/logos/campos_chilenos.svg",
    link: "#",
    altImage: "Campos chilenos",
  },
  {
    srcImage: "/linksBackgrounds/logos/cencosud.svg",
    link: "#",
    altImage: "Cencosud",
  },
  {
    srcImage: "/linksBackgrounds/logos/colbun.svg",
    link: "#",
    altImage: "Colbun",
  },
];

export default function App() {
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
        }))
      );
    }
  }, [data]);

  return (
    <div className="pt-[54px]  xl:pr-[48px] xl:pl-[66px] flex flex-col items-start w-full">
      <h1 className="xl:text-[36px]  text-[24px] font-bold text-[#134A80] text-center xl:text-start w-full">
        Links de interés
      </h1>
      <div className="w-[100%] flex flex-col items-center gap-4 mt-8">
        <div className="w-[100%] px-[20px] xl:px-[0px] flex flex-col xl:flex-row items-center justify-between gap-4">
          <AnnouncementsCard
            title={""}
            target="_blank"
            href={"https://www.bolsadesantiago.com/"}
            backgroundImage={"/linksBackgrounds/santiago.svg"}
            classes="h-[83px] xl:h-[160px] bg-white"
          />
          <AnnouncementsCard
            title={""}
            target="_blank"
            href={
              "https://www.cmfchile.cl/portal/principal/613/w3-channel.html"
            }
            backgroundImage={"/linksBackgrounds/cmf.svg"}
            classes="h-[83px] xl:h-[160px] bg-black"
          />
        </div>
        <div className="w-full mt-8 bg-white h-[96px] flex overflow-hidden items-center">
          <CarouselHorizontal images={dataParsed} />
        </div>
      </div>
    </div>
  );
}
