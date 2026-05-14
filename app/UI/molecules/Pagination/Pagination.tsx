import React, { useMemo } from "react";

type Props = {
  className?: string;
  pages: number;
  currentPage: number;
  onChangePage?: (page: number) => void;
};

const DOTS = "...";

const range = (start: number, end: number) => {
  let length = end - start + 1;
  return Array.from({ length }, (_, idx) => idx + start);
};

export const Pagination: React.FC<Props> = ({
  className,
  pages,
  currentPage,
  onChangePage,
}) => {
  const paginationRange = useMemo(() => {
    const siblingCount = 1;
    // totalPageNumbers: siblingCount + firstPage + lastPage + currentPage + 2*DOTS
    // standard formula often used is siblingCount + 5.
    // simpler heuristic: if pages count is small, just show all.

    if (pages <= 7) {
      return range(1, pages);
    }

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
    const rightSiblingIndex = Math.min(currentPage + siblingCount, pages);

    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < pages - 2;

    const firstPageIndex = 1;
    const lastPageIndex = pages;

    if (!shouldShowLeftDots && shouldShowRightDots) {
      let leftItemCount = 3 + 2 * siblingCount;
      let leftRange = range(1, leftItemCount);
      return [...leftRange, DOTS, pages];
    }

    if (shouldShowLeftDots && !shouldShowRightDots) {
      let rightItemCount = 3 + 2 * siblingCount;
      let rightRange = range(pages - rightItemCount + 1, pages);
      return [firstPageIndex, DOTS, ...rightRange];
    }

    if (shouldShowLeftDots && shouldShowRightDots) {
      let middleRange = range(leftSiblingIndex, rightSiblingIndex);
      return [firstPageIndex, DOTS, ...middleRange, DOTS, lastPageIndex];
    }

    return range(1, pages);
  }, [pages, currentPage]);

  const handleChangePage = (page: number) => {
    onChangePage?.(page);
  };

  return (
    <div
      className={`flex justify-center text-center ${className} flex flex-wrap `}
    >
      <button
        disabled={currentPage === 1}
        onClick={() => {
          const newPage = currentPage - 1;
          if (newPage >= 1) {
            handleChangePage(newPage);
          }
        }}
        style={{
          borderRight: "none",
        }}
        className={`bg-white text-t-secondary pt-[6px] pb-[6px] pl-[12px] pr-[12px] text-[14px] font-[500] leading-[21px] text-center border border-bor-primary mt-[24px] mb-[24px] rounded-l-[4px] hover:!bg-[#E1EFFE] hover:!text-[#1A56DB] cursor-pointer transition-all duration-300 ${
          currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        Anterior
      </button>

      {paginationRange.map((pageNumber, index) => {
        if (pageNumber === DOTS) {
          return (
            <span
              key={index}
              className="text-t-secondary bg-white pt-[6px] pb-[6px] pl-[12px] pr-[12px] mb-[24px] mt-[24px] border border-bor-primary font-medium"
              style={{ borderRight: "none" }}
            >
              &#8230;
            </span>
          );
        }

        return (
          <button
            key={index}
            style={{
              borderRight: "none",
            }}
            className={`text-t-secondary bg-white pt-[6px] pb-[6px] pl-[12px] pr-[12px] mb-[24px] mt-[24px] border border-bor-primary font-medium  cursor-pointer ${
              currentPage === pageNumber ? "!bg-[#E1EFFE] !text-[#1A56DB]" : ""
            } hover:!bg-[#E1EFFE] hover:!text-[#1A56DB]   transition-all duration-300 `}
            onClick={() => {
              handleChangePage(pageNumber as number);
            }}
          >
            {pageNumber}
          </button>
        );
      })}

      <button
        disabled={currentPage === pages}
        onClick={() => {
          const newPage = currentPage + 1;
          if (newPage <= pages) {
            handleChangePage(newPage);
          }
        }}
        style={{
          borderRight: "none",
        }}
        className={`pl-[12px] pr-[12px] text-t-secondary bg-white mt-[24px] mb-[24px] text-[14px] font-[500] leading-[21px] text-center border border-bor-primary mt-[24px] mb-[24px] rounded-r-[4px]  hover:!bg-[#E1EFFE] hover:!text-[#1A56DB] cursor-pointer transition-all duration-300 ${
          currentPage === pages ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        Siguiente
      </button>
    </div>
  );
};
