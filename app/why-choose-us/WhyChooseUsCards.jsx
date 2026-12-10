"use client";

import { useQuery } from "@tanstack/react-query";
import { getLandingImageUrl, getWhyChooseUs } from "../../services";
import { getLandingIcon } from "../components/LandingIcons";
import { StaggerGrid, StaggerItem } from "../components/ScrollReveal";

const FALLBACK_CARDS = [
  {
    iconName: "Lightbulb",
    imageUrl: "",
    title: "Innovative Solutions",
    description:
      "We leverage AI, cloud, and automation to build future-ready digital products that keep you ahead of the curve.",
    tag: "AI + Cloud Native Stack",
  },
  {
    iconName: "ShieldCheck",
    imageUrl: "",
    title: "Security First",
    description:
      "Every architecture adheres to industry-leading security standards, keeping enterprise and client data protected.",
    tag: "Zero-Trust · Encrypted Backups",
  },
  {
    iconName: "Layers",
    imageUrl: "",
    title: "Scalable Architecture",
    description:
      "Systems engineered to grow with your business from early launch to multi-branch enterprise scale.",
    tag: "99.9% Uptime SLA",
  },
  {
    iconName: "Users",
    imageUrl: "",
    title: "Expert Team",
    description:
      "Certified engineers with deep expertise across web, mobile, AI, cloud, and cybersecurity.",
    tag: "Dedicated Senior Architects",
  },
  {
    iconName: "CalendarCheck",
    imageUrl: "",
    title: "On-Time Delivery",
    description:
      "Agile sprint methodology and clear weekly milestones ensure your product ships right on schedule.",
    tag: "48-Hr White-Label Setup",
  },
  {
    iconName: "Headphones",
    imageUrl: "",
    title: "24/7 Support",
    description:
      "Round-the-clock technical support and AMC packages to keep mission-critical systems running smoothly.",
    tag: "Priority Ticket & Call Desk",
  },
];

export default function WhyChooseUsCards() {
  const { data } = useQuery({
    queryKey: ["whyChooseUsContent"],
    queryFn: getWhyChooseUs,
    staleTime: 60 * 1000,
  });

  const cards = data?.cards?.length ? data.cards : FALLBACK_CARDS;

  return (
    <section className="bg-dark-surface pb-20 pt-12 lg:pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, idx) => {
            const Icon = getLandingIcon(card.iconName, "Lightbulb");
            const imgSrc = getLandingImageUrl(card.imageUrl);
            return (
              <StaggerItem key={`${card.title}-${idx}`} index={idx} className="h-full">
                <article className="flex h-full flex-col justify-between gap-4 rounded-lg border border-dark-outline-variant bg-dark-surface-container p-7 shadow-lg transition-colors hover:border-dark-primary">
                  <div className="flex flex-col gap-3">
                    <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-md border border-dark-primary bg-dark-primary text-dark-on-primary shadow-md">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={card.title}
                          className="h-full w-full bg-white object-cover"
                        />
                      ) : (
                        <Icon size={21} />
                      )}
                    </div>
                    <h3 className="font-headline text-[22px] font-bold leading-7 text-dark-on-surface">
                      {card.title}
                    </h3>
                    <p className="font-body text-sm leading-relaxed text-dark-on-surface-variant">
                      {card.description}
                    </p>
                  </div>
                  <span className="border-t border-dark-outline-variant pt-3 font-mono text-xs font-medium text-brand-red">
                    {card.tag}
                  </span>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
