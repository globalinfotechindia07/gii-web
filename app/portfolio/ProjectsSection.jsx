
"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";

import { getPortfolioProjects, getPortfolioImageUrl, } from "../../services";

import "swiper/css";

const ValueCard = ({ project }) => {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      className="h-full rounded-xl border border-blue-500/20 bg-[#0B0F2A] p-6 transition duration-300 hover:border-blue-500/40"
    >
      <div className="flex justify-end">
        <span className="rounded-full bg-blue-500/10 px-2 py-1 text-xs text-blue-400">
          {project.tag}
        </span>
      </div>

      <div className="my-6 flex justify-center">
        <img
          src={getPortfolioImageUrl(project.image)}
          alt={project.title}
          className="h-24 w-24 rounded-full border-2 border-blue-500 object-contain"
        />
      </div>

      <h3 className="mb-2 font-semibold text-white">
        {project.title}
      </h3>

      <p className="mb-4 text-sm text-gray-400">
        {project.description}
      </p>

      <Link
        href={`/portfolio/${project.slug}`}
        className="cursor-pointer text-sm font-medium text-blue-400 hover:underline">
        View Details →
      </Link>
    </motion.div>
  );
};

export const ProjectsSection = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["portfolioProjects"],
    queryFn: getPortfolioProjects,
  });

  const projects = data?.data || [];

  if (isLoading) {
    return (
      <section className="bg-[#05081C] px-6 py-20 text-center text-gray-400">
        Loading projects...
      </section>
    );
  }

  if (isError) {
    return (
      <section className="bg-[#05081C] px-6 py-20 text-center text-red-400">
        Unable to load projects.
      </section>
    );
  }

  if (!projects.length) {
    return (
      <section className="bg-[#05081C] px-6 py-20 text-center text-gray-400">
        No projects available currently.
      </section>
    );
  }

  return (
    <section className="bg-[#05081C] px-6 py-20 md:px-16">
      <Swiper
        modules={[Autoplay]}
        spaceBetween={25}
        autoplay={{
          delay: 2000,
          disableOnInteraction: false,
        }}
        loop={projects.length > 3}
        breakpoints={{
          0: { slidesPerView: 1 },
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}
      >
        {projects.map((project) => (
          <SwiperSlide key={project._id}>
            <ValueCard project={project} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};
