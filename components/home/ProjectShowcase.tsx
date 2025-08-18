"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import brickHome from "@/assets/brickHome.png";
import luxury from "@/assets/luxury.png";
import Collecion1 from "@/assets/Collection1.png";
import Collecion2 from "@/assets/Collection2.png";
import gallery2 from "@/assets/gallry2.png";
import Hut from "@/assets/hut.png";
import iconGallery from "@/assets/icon-gallery.png";
import { useRouter } from "next/navigation";
import { ParallaxProvider, useParallax } from "react-scroll-parallax";

const GallerySection = ({ data }: any) => {
  const router = useRouter();
  const containerRef = useRef(null);

  const backgroundParallax: any = useParallax({
    speed: -0, // Reduced to prevent gaping
    shouldAlwaysCompleteAnimation: false,
    easing: "easeOutQuad",
  });

  const gridParallax: any = useParallax({
    speed: 35,
    easing: "easeOutQuad",
  });
  return (
    <ParallaxProvider>
      <div className="relative overflow-hidden min-h-screen" ref={containerRef}>
        {/* Background Image with smoother parallax and no gaps */}
        <div ref={backgroundParallax.ref} className="absolute inset-0 -z-10">
          <div className="relative w-full h-[110%]">
            <Image
              src={
                data?.images[0]?.mainImage?.url ||
                data?.images[0]?.backgroundImage
              }
              alt="Background"
              fill
              className="brightness-50 object-cover"
              priority
              quality={100}
            />
          </div>
        </div>

        {/* Foreground Content */}
        <div
          ref={gridParallax.ref}
          className="px-4   py-16 relative z-10 max-w-6xl mx-auto"
        >
          {/* Title Section */}
          <div>
            <h1 className="text-[36px] md:text-[48px] font-bold text-[#CB7856] my-4 text-center">
              {data?.title}
            </h1>
            <p className="text-lg text-white text-center mb-8">
              {data?.description} <br />
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data?.images.map((image: any, index: number, arr: any[]) => (
              <Link
                key={index}
                href={`/projects/catalogue/${image.slug}`}
                className={`group relative h-64 sm:h-80 overflow-hidden rounded-lg shadow-lg hover:shadow-xl transition-all duration-500`}
              >
                <div className="relative w-full h-full">
                  <div className="relative w-full h-[300px]">
                    <Image
                      src={image.mainImage?.url || image.backgroundImage}
                      alt={image.title || image.name || "Project image"}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                      quality={90}
                    />
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent flex flex-col justify-end p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <span className="text-white text-lg font-medium">
                    {image.title || "View Project"}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* CTA Button */}
          <div className="mt-10">
            <div
              className="flex justify-center cursor-pointer gap-4 items-center hover:gap-6 transition-all duration-300"
              onClick={() => router.push("/projects")}
            >
              <p className="text-white text-[18px] font-medium hover:text-[#CB7856]  transition-colors duration-300">
                View Full Gallery
              </p>
              <Image
                src={iconGallery}
                height={20}
                width={20}
                alt="Galleryicon"
                className="hover:scale-110 transition-transform duration-300"
              />
            </div>
          </div>
        </div>
      </div>
    </ParallaxProvider>
  );
};

export default GallerySection;
