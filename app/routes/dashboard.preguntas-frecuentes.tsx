import { IconFileCertificate, IconQuestionMark } from "@tabler/icons-react";
import SimpleTab from "../UI/atoms/Tab/SimpleTab";
import Button from "~/UI/atoms/Button/Button";
import { useGetFrequentlyAskedQuestions } from "~/api/FrequentlyAskedQuestions.api";
import { useEffect, useMemo } from "react";

type DataAsks = {
  icon: JSX.Element;
  title: string;
  content: string;
  document: string;
  fill: string;
};

type DataDocumentFrequency = {
  title: string;
  url: string;
};

type FrencuentlyAskedQuestions = {
  preguntas: {
    title: string;
    content: string;
    documento: string;
  }[];
  archivosFrecuentes: {
    name: string;
    url: string;
  }[];
};

export default function App() {
  const GetFrequentlyAskedQuestions = useGetFrequentlyAskedQuestions();

  const dataAsks: DataAsks[] = useMemo(() => {
    if (GetFrequentlyAskedQuestions.data?.preguntas) {
      return (
        GetFrequentlyAskedQuestions.data as FrencuentlyAskedQuestions
      ).preguntas.map((pregunta) => ({
        icon: (
          <IconQuestionMark color="#134A80" className="min-w-10" size={32} />
        ),
        title: pregunta.title,
        content: pregunta.content,
        document: pregunta.documento,
        fill: "#FFFFFF",
      }));
    }
    return [];
  }, [GetFrequentlyAskedQuestions.data]);

  const dataDocumentFrequency: DataDocumentFrequency[] = useMemo(() => {
    if (GetFrequentlyAskedQuestions.data?.archivosFrecuentes) {
      return (
        GetFrequentlyAskedQuestions.data as FrencuentlyAskedQuestions
      ).archivosFrecuentes.map((documento) => ({
        title: documento.name,
        url: documento.url,
      }));
    }
    return [];
  }, [GetFrequentlyAskedQuestions.data]);

  useEffect(() => {
    GetFrequentlyAskedQuestions.execute({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="px-[20px] py-[54px] lg:p-14 flex flex-col">
      <h1 className="md:px-[0px] text-center lg:text-left text-2xl lg:text-3xl  font-bold text-[#134A80]">
        Preguntas frecuentes
      </h1>

      {!GetFrequentlyAskedQuestions.loading ? (
        <div className="w-full flex flex-col items-center rounded-lg mt-8 rounded-xl overflow-hidden">
          {dataAsks.map((pregunta, index) => (
            <SimpleTab
              key={`pregunta-${index + 1}`}
              index={index}
              item={pregunta}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 flex justify-center">
          <div className="loader"></div>
        </div>
      )}

      <h1 className="text-2xl font-bold text-[#134A80] mt-8 text-center xl:text-left">
        Documentos de uso frecuente
      </h1>

      <div className="w-full justify-between gap-4 items-center rounded-lg mt-8 grid grid-cols-1 xl:grid-cols-4">
        {dataDocumentFrequency?.map((documento, index) => (
          <Button
            key={`documento-${index + 1}`}
            href={documento.url}
            target="_blank"
            classes="w-full cursor-pointer !px-0 !py-0 h-[92px]"
          >
            <div className="flex flex-col justify-center items-center bg-white rounded-xl h-full w-full shadow-md gap-2">
              <IconFileCertificate
                color="#134A80"
                className="min-w-10"
                size={24}
              />
              <p className="text-xs max-w-[120px] font-[400] text-[#1F2A37]">
                {documento.title}
              </p>
            </div>
          </Button>
        ))}
      </div>

      <div className="w-[100%] flex flex-col justify-center items-center rounded-lg mt-8 gap-4 text-center">
        <h2 className="text-2xl text-[#1F2A37] font-[100]">
          ¿Aún tienes dudas?
        </h2>
        <p className="text-base text-[#1F2A37] font-[400] ,t">
          Debe enviar un correo a{" "}
          <a
            className="text-[#134A80] font-bold"
            href="mailto:acciones@sercor.cl"
          >
            acciones@sercor.cl
          </a>{" "}
          o bien dirigirse a nuestras oficinas en el horario de atención
          indicado en el item de contacto
        </p>
      </div>
    </div>
  );
}
