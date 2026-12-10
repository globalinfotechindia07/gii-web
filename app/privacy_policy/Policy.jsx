"use client";

import { useQuery } from "@tanstack/react-query";
import { getPrivacyPolicy } from "../../services";
import { getLandingIcon } from "../components/LandingIcons";
import { StaggerGrid, StaggerItem } from "../components/ScrollReveal";

const FALLBACK_SECTIONS = [
  {
    iconName: "Database",
    title: "1. Information We Collect",
    body: "We collect information you provide directly when registering as a reseller, submitting a contact inquiry, or applying for a role — including your name, email address, phone number, business details, and project preferences. We also collect essential technical logs (IP address, browser type, session cookies) to keep our portal secure.",
  },
  {
    iconName: "Eye",
    title: "2. How We Use Your Information",
    body: "Your data is used strictly to verify your account via OTP, provision access to assigned SaaS projects, process reseller leads and sales commissions, respond to support requests, and send important service notifications.",
  },
  {
    iconName: "Lock",
    title: "3. Data Protection & Encryption",
    body: "All sensitive credentials are encrypted at rest using AES-256-GCM encryption, passwords are hashed using industry-standard bcrypt, and authenticated portal sessions use HTTP-only cookies over HTTPS.",
  },
  {
    iconName: "Server",
    title: "4. Data Sharing & Third Parties",
    body: "We never sell or rent your personal or client lead data to third parties. Data is shared only with essential infrastructure providers (such as email delivery and cloud hosting) bound by strict confidentiality obligations, or when required by law.",
  },
  {
    iconName: "ShieldAlert",
    title: "5. Your Rights & Control",
    body: "You may request access to, correction of, or deletion of your account information at any time. Reseller lead records remain private to your workspace and are never exposed to other resellers.",
  },
  {
    iconName: "Mail",
    title: "6. Contact for Privacy Inquiries",
    body: "If you have questions about this Privacy Policy or how your data is handled, please contact our Data Protection team at info@globalinfotechindia.com or call +91 8788610181.",
  },
];

export default function Policy() {
  const { data } = useQuery({
    queryKey: ["privacyPolicyContent"],
    queryFn: getPrivacyPolicy,
    staleTime: 60 * 1000,
  });

  const sections = data?.sections?.length ? data.sections : FALLBACK_SECTIONS;

  return (
    <section className="bg-dark-surface py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {sections.map((sec, idx) => {
            const Icon = getLandingIcon(sec.iconName, "ShieldCheck");
            return (
              <StaggerItem key={`${sec.title}-${idx}`} index={idx} className="h-full">
                <article className="flex h-full flex-col gap-3 rounded-xl border border-dark-outline-variant bg-white p-7 shadow-md transition hover:border-dark-primary">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-dark-primary text-white">
                      <Icon size={19} />
                    </span>
                    <h2 className="font-headline text-xl font-bold text-dark-on-surface">
                      {sec.title}
                    </h2>
                  </div>
                  <p className="whitespace-pre-line font-body text-sm leading-relaxed text-dark-on-surface-variant">
                    {sec.body}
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
