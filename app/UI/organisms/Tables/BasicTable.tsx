import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { useState } from "react";

interface Props {
  data: {
    columns: {
      head: string;
      key: string;
      width?: string;
      sort?: boolean;
    }[];
    rows: { [key: string]: string | number | boolean | JSX.Element }[];
  };
  hightlightCol?: string;
  hightlightLastRow?: boolean;
  highlightFirstCol?: boolean;
  mergeRows?: boolean;
  classes?: string;
  classesColumns?: string;
  tagCol?: number;
  minW?: string;
  classesRow?: string;
  onSort?: (sort: { key: string; value: boolean }) => void;
  initialSort?: Record<string, boolean>;
}

const TdStyle = {
  ThStyle:
    "border-l text-start border-transparent py-5 px-4 text-xs text-white font-normal uppercase ",
  TdStyle:
    "text-[#111928]  border-l border-l-transparent dark:border-dark dark:text-dark-7 py-5 px-4  text-sm font-normal ",
};

const BasicTable = ({
  data,
  hightlightCol,
  hightlightLastRow,
  highlightFirstCol,
  tagCol,
  classes,
  classesColumns,
  classesRow,
  minW = "1090px",
  initialSort = {},
  onSort,
}: Props) => {
  const [currentSort, setCurrentSort] =
    useState<Record<string, boolean>>(initialSort);

  const handleSort = (key: string) => {
    setCurrentSort({
      ...currentSort,
      [key]: !currentSort[key],
    });
    onSort?.({
      key,
      value: !currentSort[key],
    });
  };

  return (
    <table
      className={`w-full flex flex-col rounded-b-xl ${classes} overflow-auto scrollbar-thin`}
    >
      <thead
        style={{
          minWidth: minW,
        }}
        className={`bg-[#1E429F] rounded-tr-xl rounded-tl-xl w-full`}
      >
        <tr className="flex justify-between items-center">
          {data?.columns?.map(({ centered = true, ...item }: any) => (
            <th
              key={item.head}
              style={{
                minWidth: item.width ?? "25%",
                justifyItems: centered ? "center" : undefined,
                textAlign: centered ? "center" : undefined,
              }}
              className={` text-lg font-semibold	${TdStyle.ThStyle} ${classesColumns} relative`}
            >
              <div className="flex justify-between items-center ">
                <span>{item.head}</span>
                {item?.sort && (
                  <div className="mr-2 absolute right-0">
                    <IconChevronUp
                      color={currentSort?.[item.key] ? "#fff" : "#D1D5DB"}
                      className="cursor-pointer"
                      onClick={() => handleSort(item.key)}
                      size={18}
                    />
                    <IconChevronDown
                      color={!currentSort?.[item.key] ? "#fff" : "#D1D5DB"}
                      className="cursor-pointer"
                      onClick={() => handleSort(item.key)}
                      size={18}
                    />
                  </div>
                )}
              </div>
            </th>
          ))}
        </tr>
      </thead>

      <tbody
        style={{
          minWidth: minW,
        }}
        className={`bg-bg-primary rounded-b-xl overflow-hidden w-full`}
      >
        {data?.rows?.map((item, idx) => {
          if (hightlightLastRow && idx === data.rows.length - 1) {
            return (
              <tr
                style={{
                  minWidth: minW,
                }}
                key={`${item.id}-${idx}`}
                className={`flex justify-around  bg-bg-primary ${classesRow}`}
              >
                {data?.columns?.map((col, colIdx) => (
                  <td
                    style={{
                      minWidth: col.width,
                    }}
                    key={`${col.head}-${item.id}`}
                    className={` bg-gray-dark ${
                      TdStyle.TdStyle
                    } ${classesColumns} ${
                      hightlightCol === col.key
                        ? "font-bold bg-bg-primary"
                        : " bg-gray-dark"
                    }${
                      highlightFirstCol && colIdx === 0 ? "bg-[#F5F3FF]" : " "
                    } ${
                      idx === data.rows.length - 1 && colIdx === 0
                        ? "rounded-bl-xl"
                        : ""
                    } ${
                      idx === data.rows.length - 1 &&
                      colIdx === data.columns.length - 1
                        ? "rounded-br-xl"
                        : ""
                    }`}
                  >
                    {tagCol !== colIdx ? (
                      <div className="bg-bg-third rounded-full px-[10px] py-[3px] font-bold ">
                        {item[col.key]}
                      </div>
                    ) : (
                      item[col.key]
                    )}
                  </td>
                ))}
              </tr>
            );
          }
          return (
            <tr
              style={{
                minWidth: minW,
              }}
              key={`${item.id}-${idx}`}
              className={` flex justify-around ${classesRow}`}
            >
              {data?.columns?.map((col, colIdx) => (
                <td
                  style={{
                    minWidth: col.width,
                    backgroundColor:
                      colIdx === 0 && item.bgColor
                        ? (item.bgColor as string)
                        : idx % 2 === 0
                        ? "#FFFFFF"
                        : "#E5E7EB",
                  }}
                  key={`${col.head}-${item.id}`}
                  className={`text-sm	  
                    font-medium	 flex items-center
                    ${TdStyle.TdStyle} ${classesColumns} ${
                    highlightFirstCol && colIdx === 0 && "bg-[#F5F3FF]"
                  }  ${
                    idx === data.rows.length - 1 && colIdx === 0
                      ? "rounded-bl-xl"
                      : ""
                  } ${
                    idx === data.rows.length - 1 &&
                    colIdx === data.columns.length - 1
                      ? "rounded-br-xl"
                      : ""
                  } ${
                    colIdx !== data.columns.length - 1
                      ? "border-r border-[#D1D5DB]"
                      : ""
                  } 
                  
                  `}
                >
                  {tagCol === colIdx && item[col.key] ? (
                    <div className={` text-sm font-medium rounded-full  `}>
                      {item[col.key]}
                    </div>
                  ) : (
                    <div
                      className={
                        "w-full" + (item[col.key] === "-" ? " text-center" : "")
                      }
                    >
                      {col.render?.(item) || item[col.key]}
                    </div>
                  )}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export default BasicTable;
