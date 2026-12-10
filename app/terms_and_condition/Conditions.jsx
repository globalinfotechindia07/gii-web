"use client";

import { useQuery } from "@tanstack/react-query";
import { getTermsConditions } from "../../services";
import { getLandingIcon } from "../components/LandingIcons";
import { StaggerGrid, StaggerItem } from "../components/ScrollReveal";

const FALLBACK_SECTIONS = [
  {
    iconName: "Briefcase",
    title: "1. Scope of Services & Reseller Access",
    body: "Global Infotech India Pvt. Ltd. provides custom software development, cloud SaaS platforms, and authorized reseller access. Resellers may demonstrate, market, and sell assigned products strictly in accordance with approved pricing and brand guidelines.",
  },
  {
    iconName: "ShieldCheck",
    title: "2. Account Registration & Security",
    body: "Users must provide accurate information during registration and complete email OTP verification. You are responsible for safeguarding your login credentials and testing portal passwords provided within your workspace.",
  },
  {
    iconName: "Award",
    title: "3. Intellectual Property Rights",
    body: "All source code, UI designs, trademarks, brochures, and software architectures remain the intellectual property of Global Infotech India Pvt. Ltd. unless explicitly transferred under a separate written enterprise agreement.",
  },
  {
    iconName: "CreditCard",
    title: "4. Payments, Commissions & Billing",
    body: "Reseller commissions, project licensing fees, and maintenance (AMC) terms are governed by the active commercial schedule in your portal. Confirmed sales are settled according to the agreed payout cycle.",
  },
  {
    iconName: "Ban",
    title: "5. Acceptable Use & Account Status",
    body: "Reverse engineering, unauthorized credential sharing, scraping, or abusive use of demo environments is prohibited. Global Infotech India reserves the right to deactivate accounts that violate these terms.",
  },
  {
    iconName: "Scale",
    title: "6. Governing Law & Contact",
    body: "These Terms & Conditions are governed by the laws of India, with jurisdiction in Nagpur, Maharashtra. For legal notices or clarifications, write to info@globalinfotechindia.com.",
  },
];

export default function Conditions() {
  const { data } = useQuery({
    queryKey: ["termsConditionsContent"],
    queryFn: getTermsConditions,
    staleTime: 60 * 1000,
  });

  const sections = data?.sections?.length ? data.sections : FALLBACK_SECTIONS;

  return (
    <section className="bg-dark-surface py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {sections.map((item, idx) => {
            const Icon = getLandingIcon(item.iconName, "Scale");
            return (
              <StaggerItem key={`${item.title}-${idx}`} index={idx} className="h-full">
                <article className="flex h-full flex-col gap-3 rounded-xl border border-dark-outline-variant bg-white p-7 shadow-md transition hover:border-dark-primary">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-dark-primary text-white">
                      <Icon size={19} />
                    </span>
                    <h2 className="font-headline text-xl font-bold text-dark-on-surface">
                      {item.title}
                    </h2>
                  </div>
                  <p className="whitespace-pre-line font-body text-sm leading-relaxed text-dark-on-surface-variant">
                    {item.body}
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
