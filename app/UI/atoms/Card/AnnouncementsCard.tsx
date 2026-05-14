interface Props {
  title: string;
  subTitle?: string;
  icon?: React.ReactNode;
  href: string;
  backgroundImage: string;
  classes?: string;
  target?: string;
  applyFilter?: boolean;
}
const AnnouncementsCard = ({
  title,
  subTitle,
  icon,
  href,
  backgroundImage,
  classes,
  target,
  applyFilter,
}: Props) => {
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (href) {
      window.open(href, target ?? "_self");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`min-h-[100px] cursor-pointer w-full bg-[#134A80] px-4 rounded-3xl flex flex-col justify-center items-center ${classes}`}
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        ...(applyFilter && {
          backgroundColor: "rgba(0, 0, 0, 0.189)",
          backgroundBlendMode: "multiply",
        }),
      }}
    >
      {subTitle ? (
        <div className="py-[28px] w-full xl:w-[50%] flex flex-col justify-center items-center gap-2">
          <div className="w-full flex  items-center gap-6">
            <p className="lg:text-xl text-base text-white font-[400]">
              {title}
            </p>
            <div className="w-[50%] h-[1px] bg-white" />
          </div>
          <p className="text-2xl lg:text-3xl w-full  text-left text-white font-[700]">
            {subTitle}
          </p>
        </div>
      ) : (
        <div className="w-full flex justify-center items-center gap-2 py-[24px]">
          {icon ?? ""}
          <p className="text-base lg:text-2xl	text-white font-[700]">{title}</p>
        </div>
      )}
    </button>
  );
};

export default AnnouncementsCard;
