import { IconX } from "@tabler/icons-react";
import { FC, useRef } from "react";
import Button from "~/UI/atoms/Button/Button";

type InputFileProps = {
  onChangeFile: (file: File | null) => void;
  fileName?: string;
  classes?: string;
  hasError?: {
    message?: string | React.ReactNode;
    type?: string;
  };
  floatError?: boolean;
  label?: string;
};

export const InputFile: FC<InputFileProps> = ({
  onChangeFile,
  fileName,
  classes,
  hasError,
  floatError,
  label,
}) => {
  const inputFileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files ? event.target.files[0] : null;
    onChangeFile?.(file);
  };

  const handleRemoveFile = () => {
    onChangeFile(null);
    if (inputFileRef.current) {
      inputFileRef.current.files = null;
    }
  };

  return (
    <div className={`relative ${classes}`}>
      <div className={`grid grid-cols-10  w-full min-h-[54px] `}>
        <div className="col-span-4 xl:col-span-2 min-h-[54px]  h-full   min-w-[133px]">
          <Button
            skeleton={false}
            type="button"
            rounded="xl"
            border
            onClick={() => inputFileRef.current?.click()}
            style={{
              borderTopRightRadius: "0px",
              borderBottomRightRadius: "0px",
            }}
            classes={`min-h-[54px] h-full bg-s-primary w-full cursor-pointer border border-s-primary`}
          >
            <div className="flex gap-2 text-white text-sm">
              <p>{label || "Elige un documento"}</p>
            </div>
          </Button>
          <input
            ref={inputFileRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf, .doc, .docx, .xls, .xlsx"
          />
        </div>
        <div className="col-span-6 xl:col-span-8 h-full min-h-[54px]">
          <div className="px-[16px] flex items-center justify-between w-full h-full min-h-[54px] bg-white rounded-r-xl ">
            <p className={`${fileName ? "" : "text-[gray]"}`}>
              {fileName || "Sin archivo seleccionado"}
            </p>
            {fileName && (
              <button
                className="cursor-pointer"
                type="button"
                onClick={handleRemoveFile}
              >
                <IconX size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
      {hasError?.message && (
        <p
          className={`text-sm font-[400] text-[#EF4444] mt-[8px] ${
            floatError && "absolute"
          } `}
        >
          {hasError.message}
        </p>
      )}
    </div>
  );
};
