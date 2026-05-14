import React from "react";
// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react";
import { Controller, Scrollbar, A11y, Autoplay } from "swiper/modules";

// Import Swiper styles
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/scrollbar";
import "swiper/css/controller";
import "./CarouselHorizontal.css";
import {
  IconChevronCompactLeft,
  IconChevronCompactRight,
} from "@tabler/icons-react";

type Images = {
  srcImage: string;
  altImage: string;
  link: string;
};

const CarouselHorizontal = ({
  images = [],
  slideClass,
}: {
  images: Images[];
  slideClass?: string;
}) => {
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  const refSwiper = React.useRef<any>(null);

  return (
    <div className="w-full relative">
      {!!images?.length && (
        <Swiper
          modules={[Controller, Scrollbar, A11y, Autoplay]}
          spaceBetween={16}
          slidesPerView={8}
          loop
          ref={refSwiper}
          autoplay
          breakpoints={{
            320: {
              slidesPerView: 2,
              spaceBetween: 16,
            },
            640: {
              slidesPerView: 2,
            },
            768: {
              slidesPerView: 3,
            },
            1024: {
              slidesPerView: 4,
            },
            1280: {
              slidesPerView: 6,
            },
            1440: {
              slidesPerView: 6,
            },
          }}
          className="relative text-slate-600"
        >
          {images.map((image) => (
            <SwiperSlide key={image.srcImage}>
              <a
                className="h-full w-full flex justify-center"
                href={image?.link}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  className={`max-w-[110px] h-[74px] ${
                    slideClass ?? ""
                  }  lg:max-w-[140px]  lg:object-center object-scale-down  transition-all duration-300 cursor-pointer`}
                  src={`${image.srcImage}`}
                  alt={image.altImage}
                />
              </a>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
      <button
        type="button"
        className="bg-white w-[24px] h-full absolute top-0 right-0 xs:-right-[32px] z-10 cursor-pointer"
        onClick={() => refSwiper?.current?.swiper?.slideNext()}
      >
        <IconChevronCompactRight className="w-[24px] h-[24px] xs:size-full text-s-primary" />
      </button>
      <button
        type="button"
        className="bg-white w-[24px] h-full absolute top-0 left-0 xs:left-[-32px] z-10 cursor-pointer"
        onClick={() => refSwiper?.current?.swiper?.slidePrev()}
      >
        <IconChevronCompactLeft className="w-[24px] h-[24px] xs:size-full text-s-primary" />
      </button>
    </div>
  );
};

export default React.memo(CarouselHorizontal);
