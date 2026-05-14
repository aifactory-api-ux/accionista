import { IconCircleX } from "@tabler/icons-react";
import { Fragment } from "react/jsx-runtime";
import Divider from "~/UI/atoms/Divider";
import { MenuButton } from "~/UI/molecules";

type DrawerMobileProps = {
  isOpen: boolean;
  onClose: () => void;
  menuItems: {
    label: string;
    href: string;
    icon?: JSX.Element;
    defaultCollapsed?: boolean;
    child?: {
      label: string;
      href: string;
    }[];
  }[];
};

export const DrawerMobile = ({
  isOpen,
  onClose,
  menuItems,
}: DrawerMobileProps) => {
  return (
    <div>
      <div
        className={`fixed z-100 top-[84px] left-0 max-w-[500px] w-full h-full bg-white shadow-lg transform z-20 ${
          isOpen ? "translate-x-0" : "translate-x-[-100%]"
        } transition-transform duration-500 ease-in-out`}
      >
        <div className="absolute top-[8px] right-[12px] ">
          <IconCircleX
            onClick={onClose}
            className="text-[#134A80] ml-auto"
            size={24}
          />
        </div>
        <div className="px-[8px] h-[calc(100vh-84px)] overflow-y-auto">
          {menuItems?.map((item, index) => {
            return (
              <Fragment key={`${index}-${item.label}`}>
                {!item.label ? (
                  <Divider className="gray-200  mx-[18px]" />
                ) : (
                  <MenuButton
                    defaultCollapsed={item.defaultCollapsed ?? false}
                    icon={item.icon}
                    title={item.label}
                    href={item.href}
                  >
                    {item.child && item.child.length > 0 && (
                      <div className="flex flex-col gap-4">
                        {item.child.map((child, indx) => (
                          <a
                            className="text-t-primary mx-[48px] py-[6px]"
                            href={child.href}
                            key={`${indx}-${child.label}`}
                          >
                            <span>{child.label}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </MenuButton>
                )}
              </Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
