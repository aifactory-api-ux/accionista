import React from 'react'
interface Props {
  logo: string;
  border?: boolean;
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';
  href?: string | URL;
  classes: string;
}

const LogoButton: React.FC<Props> = ({
  logo,
  border,
  rounded,
  href,
  classes,
}: Props) => {
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (href) {
      window.location.replace(href);
    }
  };

  return (
    <button
      type="button"
      className={`
        ${border ? "border-2" : ""}
        hover:opacity-60
        flex
        items-center
        justify-around
        ${rounded ? `rounded-${rounded-sm}` : ""}
        ${classes}
      `}
      onClick={handleClick}
    >
      <img src={`${logo}?format=webp`} alt="Logo" />
    </button>
  );
};

export default LogoButton;
