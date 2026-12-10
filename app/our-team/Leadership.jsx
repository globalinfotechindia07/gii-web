"use client";

import { useQuery } from "@tanstack/react-query";
import { getPublicLeadership, getTeamImageUrl } from "../../services";
import { StaggerGrid, StaggerItem, TypewriterHeading } from "../components/ScrollReveal";

const FALLBACK_LEADERS = [
  {
    name: "Ajinkya",
    role: "Our Leadership",
    designation: "DIRECTOR & CO-FOUNDER",
    image: "/images/Ajinkya.jpeg",
    initials: "AJ",
    bio: "Guides company strategy, enterprise partnerships, and digital transformation initiatives across India and global markets.",
  },
  {
    name: "Dhruv",
    role: "Our Leadership",
    designation: "DIRECTOR & TECHNOLOGY LEAD",
    image: "/images/Dhruv.jpeg",
    initials: "DH",
    bio: "Oversees cloud architecture, product engineering, and scalable SaaS platforms built for high reliability.",
  },
  {
    name: "Kalyani",
    role: "Our Leadership",
    designation: "OPERATIONS & DELIVERY LEAD",
    image: "/images/Kalyani.jpeg",
    initials: "KA",
    bio: "Leads client delivery, reseller onboarding, and quality assurance to ensure every project ships on schedule.",
  },
];

export default function Leadership() {
  const { data } = useQuery({
    queryKey: ["publicLeadership"],
    queryFn: getPublicLeadership,
    staleTime: 60 * 1000,
  });

  const leaders = data?.data?.length ? data.data : FALLBACK_LEADERS;

  return (
    <section className="bg-dark-surface py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <span className="font-body text-xs font-bold uppercase tracking-widest text-brand-red">
            Leadership
          </span>
          <TypewriterHeading
            text="Our Leadership"
            highlight="Leadership"
            className="mt-2 font-headline text-3xl font-bold text-dark-on-surface sm:text-4xl"
          />
        </div>

        <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {leaders.map((leader, idx) => {
            const imgSrc = getTeamImageUrl(leader.image);
            const titleText = leader.designation || leader.role;
            return (
              <StaggerItem key={leader._id || `${leader.name}-${idx}`} index={idx} className="h-full">
                <article className="flex h-full flex-col items-center rounded-xl border border-dark-outline-variant bg-white p-7 text-center shadow-md transition hover:border-dark-primary">
                  {imgSrc ? (
                    <div className="h-28 w-28 overflow-hidden rounded-full border-2 border-dark-primary p-1 shadow-sm">
                      <img
                        src={imgSrc}
                        alt={leader.name}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-full bg-dark-primary font-headline text-2xl font-bold text-white shadow-sm">
                      {leader.initials || leader.name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <h3 className="mt-5 font-headline text-xl font-bold text-dark-on-surface">
                    {leader.name}
                  </h3>
                  <p className="mt-1 font-body text-xs font-bold uppercase tracking-wider text-brand-red">
                    {titleText}
                  </p>
                  {leader.designation && leader.role && leader.designation !== leader.role && (
                    <span className="mt-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600">
                      {leader.role}
                    </span>
                  )}
                  <p className="mt-3 font-body text-sm leading-relaxed text-dark-on-surface-variant">
                    {leader.bio}
                  </p>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
