import { IconChevronDown, IconChevronRight } from "@tabler/icons-react";
import React, { Fragment } from "react";
import { useCollapse } from "~/hooks";

type LinkProps = {
  href?: string;
  children: React.ReactNode;
  className: string;
  onClick?: () => void;
};

const Link = ({ href, children, className, onClick }: LinkProps) => {
  if (href) {
    return (
      <a className={`${className}  no-underline	`} href={href}>
        {children}
      </a>
    );
  } else {
    return (
      <button onClick={onClick} className={className}>
        {children}
      </button>
    );
  }
};

type MenuButtonProps = {
  title: string;
  icon?: JSX.Element;
  href: string;
  children?: React.ReactNode;
  defaultCollapsed?: boolean;
};

export const MenuButton = ({
  title,
  icon,
  href,
  children,
  defaultCollapsed = true,
}: MenuButtonProps) => {
  const { collapsed, toggle, containerRef } = useCollapse(defaultCollapsed);

  return (
    <Fragment>
      <Link
        onClick={toggle}
        href={!children ? href : undefined}
        className="text-t-primary flex items-center p-4 w-full"
      >
        <span className="mr-[8px] text-s-primary ">{icon}</span>
        <span>{title}</span>
        {children && (
          <div className="ml-auto">
            <IconChevronRight
              className={`text-gray-900 ${
                collapsed && "rotate-90"
              } transition-all duration-200  `}
              size={24}
            />
          </div>
        )}
      </Link>
      <div
        ref={containerRef}
        className="overflow-hidden transition-all duration-200"
        style={{
          height: collapsed ? containerRef.current?.scrollHeight : 0,
        }}
      >
        {children}
      </div>
    </Fragment>
  );
};
