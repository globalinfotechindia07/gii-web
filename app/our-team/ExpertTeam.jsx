
"use client";

import React from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { getPublicExperts, getTeamImageUrl } from "../../services";

const ExpertTeam = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["publicExperts"],
    queryFn: getPublicExperts,
  });

  const experts = data?.data || [];

  return (
    <section className="relative bg-[#0b0f2a] py-24 px-6 md:px-20 text-center overflow-hidden">
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-600/10 blur-[140px] rounded-full" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="inline-block border border-blue-500/30 text-blue-400 text-xs tracking-widest px-6 py-2 rounded-full mb-6 uppercase"
      >
        Experts
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-4xl md:text-5xl font-bold text-white mb-16"
      >
        Meet Our Expert Team
      </motion.h2>

      {isLoading ? (
        <p className="text-gray-400">Loading expert team...</p>
      ) : isError ? (
        <p className="text-red-400">Unable to load expert team.</p>
      ) : experts.length === 0 ? (
        <p className="text-gray-400">Expert profiles coming soon.</p>
      ) : (
        <motion.div
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.15 },
            },
          }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {experts.map((expert) => (
            <motion.div
              key={expert._id}
              variants={{
                hidden: { opacity: 0, y: 50 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.7 },
                },
              }}
              whileHover={{ y: -12, scale: 1.03 }}
              className="group relative bg-[#111633] p-8 rounded-2xl border border-gray-700 hover:border-blue-500 transition duration-300 overflow-hidden"
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-gradient-to-br from-blue-500/10 to-indigo-500/10 blur-xl" />

              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="relative w-20 h-20 rounded-full mx-auto mb-6 overflow-hidden border-2 border-blue-500"
              >
                {expert.image ? (
                  <img
                    src={getTeamImageUrl(expert.image)}
                    alt={expert.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-2xl font-bold text-white">
                    {expert.initials || expert.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </motion.div>

              <h3 className="relative text-xl font-bold text-white mb-1">
                {expert.name}
              </h3>

              <p className="relative text-blue-400 text-[11px] font-bold mb-4 tracking-wider">
                {expert.role}
              </p>

              <p className="relative text-gray-400 text-sm leading-relaxed">
                {expert.bio}
              </p>
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
};

export default ExpertTeam;