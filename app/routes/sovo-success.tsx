import React from "react";
const SovoSuccess = () => {
  return (
    <div className="bg-white  ">
      <div className="m-auto max-w-[380px] pt-[100px] px-4">
        <img
          className="w-[270px] min-w-[270px] m-auto min-h-[78px] h-[78px]"
          src="/logo-black.svg"
          alt="logo"
        />
        <div>
          <p className="text-t-primary font-bold text-xl text-center mt-[20px]">
            Proceso de enrolamiento exitoso
          </p>
          <p className="mt-4 text-t-secondary text-lg text-center">
            Puede cerrar esta ventana y continuar desde el sitio de SerCor
          </p>
        </div>
      </div>
    </div>
  );
};

export default SovoSuccess;
