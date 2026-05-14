export const LoadingPage = () => {
  return (
    <div className="bg-white flex items-center justify-center w-[100vw] h-[100vh]">
      {/* <BeatLoader /> */}
      <div className="flex flex-col items-center justify-center">
        <img src="/logo-black.svg" alt="logo-sercor" />
        <h1 className="text-s-primary font-bold">Cargando...</h1>
      </div>
    </div>
  );
};
