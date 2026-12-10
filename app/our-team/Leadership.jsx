
"use client";

import React from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { getPublicLeadership, getTeamImageUrl } from "../../services";

export default function Leadership() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["publicLeadership"],
    queryFn: getPublicLeadership,
  });

  const leaders = data?.data || [];

  return (
    <section className="bg-[#0b0f2a] py-24 px-6 text-center overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-blue-400 font-bold tracking-widest text-sm uppercase mb-4">
          Leadership
        </div>
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-16">
          Our Leadership
        </h2>
      </motion.div>

      {isLoading ? (
        <p className="text-gray-400">Loading leadership...</p>
      ) : isError ? (
        <p className="text-red-400">Unable to load leadership team.</p>
      ) : leaders.length === 0 ? (
        <p className="text-gray-400">Leadership profiles coming soon.</p>
      ) : (
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.15 } },
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {leaders.map((person) => (
            <motion.div
              key={person._id}
              variants={{
                hidden: { opacity: 0, y: 50 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6 },
                },
              }}
              whileHover={{ y: -10 }}
              className="group bg-[#111633] p-8 rounded-xl border border-gray-700 hover:border-blue-500 transition relative overflow-hidden"
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 bg-gradient-to-br from-blue-500/10 to-indigo-500/10" />

              <div className="relative overflow-hidden rounded-full w-24 h-24 mx-auto mb-6 border-2 border-blue-500">
                {person.image ? (
                  <img
                    src={getTeamImageUrl(person.image)}
                    alt={person.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-2xl font-bold">
                    {person.initials || person.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>

              <h3 className="relative text-xl font-bold text-white mb-1">
                {person.name}
              </h3>

              <p className="relative text-blue-400 text-xs font-bold mb-4 tracking-wider">
                {person.role}
              </p>

              <p className="relative text-gray-400 text-sm leading-relaxed">
                {person.bio}
              </p>
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}