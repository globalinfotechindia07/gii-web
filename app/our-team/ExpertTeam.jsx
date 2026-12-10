"use client";

import { useQuery } from "@tanstack/react-query";
import { getPublicExperts, getTeamImageUrl } from "../../services";
import { StaggerGrid, StaggerItem, TypewriterHeading } from "../components/ScrollReveal";

const FALLBACK_EXPERTS = [
  {
    initials: "DT",
    name: "Dinesh Tawade",
    role: "Engineering",
    designation: "TEAM LEAD",
    image: "",
    bio: "Leads the development team with expertise in building end-to-end web applications using modern frontend and backend technologies.",
  },
  {
    initials: "RN",
    name: "Riddhi Nahate",
    role: "Mobile Engineering",
    designation: "FLUTTER DEVELOPER",
    image: "",
    bio: "Specializes in building smooth, cross-platform mobile applications using Flutter for iOS and Android.",
  },
  {
    initials: "TS",
    name: "Tarun Sharma",
    role: "Engineering",
    designation: "FULL-STACK ENGINEER",
    image: "/images/Tarun Sharma.jpeg",
    bio: "Engineers scalable APIs, database architectures, and responsive interfaces across enterprise SaaS products.",
  },
];

export default function ExpertTeam() {
  const { data } = useQuery({
    queryKey: ["publicExperts"],
    queryFn: getPublicExperts,
    staleTime: 60 * 1000,
  });

  const experts = data?.data?.length ? data.data : FALLBACK_EXPERTS;

  return (
    <section className="border-t border-dark-outline-variant bg-dark-background py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <span className="rounded-full bg-dark-primary px-4 py-1 font-body text-xs font-bold uppercase tracking-widest text-white">
            Experts
          </span>
          <TypewriterHeading
            text="Meet Our Expert Team"
            highlight="Expert Team"
            className="mt-4 font-headline text-3xl font-bold text-dark-on-surface sm:text-4xl"
          />
        </div>

        <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {experts.map((member, idx) => {
            const imgSrc = getTeamImageUrl(member.image);
            const titleText = member.designation || member.role;
            return (
              <StaggerItem key={member._id || `${member.name}-${idx}`} index={idx} className="h-full">
                <article className="flex h-full flex-col items-center rounded-xl border border-dark-outline-variant bg-dark-surface p-7 text-center shadow-md transition hover:border-dark-primary">
                  {imgSrc ? (
                    <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-dark-primary p-0.5 shadow-sm">
                      <img
                        src={imgSrc}
                        alt={member.name}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-dark-primary font-headline text-2xl font-bold text-white shadow-sm">
                      {member.initials || member.name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <h3 className="mt-5 font-headline text-xl font-bold text-dark-on-surface">
                    {member.name}
                  </h3>
                  <p className="mt-1 font-body text-xs font-bold uppercase tracking-wider text-brand-red">
                    {titleText}
                  </p>
                  {member.designation && member.role && member.designation !== member.role && (
                    <span className="mt-1.5 rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600">
                      {member.role}
                    </span>
                  )}
                  <p className="mt-3 font-body text-sm leading-relaxed text-dark-on-surface-variant">
                    {member.bio}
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
