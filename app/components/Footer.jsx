"use client";

import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Mail, MapPin, Phone } from "lucide-react";
import { getContactSettings } from "../../services";

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23a3.73 3.73 0 0 1-.9 1.38 3.73 3.73 0 0 1-1.38.9c-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.73 3.73 0 0 1-1.38-.9 3.73 3.73 0 0 1-.9-1.38c-.16-.43-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.9 5.9 0 0 0-2.12 1.39A5.9 5.9 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.39 2.12a5.9 5.9 0 0 0 2.12 1.39c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.12-1.39 5.9 5.9 0 0 0 1.39-2.12c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.39-2.12A5.9 5.9 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84Zm0 10.16A4 4 0 1 1 16 12a4 4 0 0 1-4 4Zm7.85-10.4a1.44 1.44 0 1 1-1.44-1.44 1.44 1.44 0 0 1 1.44 1.44Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M22.68 0H1.32C.59 0 0 .59 0 1.32v21.36C0 23.41.59 24 1.32 24H12.8v-9.29H9.69v-3.62h3.12V8.41c0-3.1 1.89-4.79 4.66-4.79 1.32 0 2.46.1 2.79.14v3.24h-1.92c-1.5 0-1.79.72-1.79 1.77v2.32h3.58l-.47 3.62h-3.11V24h6.12c.73 0 1.32-.59 1.32-1.32V1.32C24 .59 23.41 0 22.68 0Z" />
    </svg>
  );
}

export default function Footer() {
  const { data } = useQuery({
    queryKey: ["contactSettings"],
    queryFn: getContactSettings,
    staleTime: 60 * 1000,
  });

  const contact = data?.data || {};
  const social = contact.socialLinks || {};
  const address =
    contact.address?.replace(/\n+/g, ", ") ||
    "Shantiniketan Society, Pratap Nagar, Nagpur, Maharashtra 440022";
  const email = contact.email || "info@globalinfotechindia.com";
  const phone = contact.phone || "+91 8788610181";

  const socialItems = [
    { key: "youtube", label: "YouTube", url: social.youtube, Icon: YouTubeIcon, hover: "hover:bg-[#FF0000]" },
    { key: "linkedin", label: "LinkedIn", url: social.linkedin, Icon: LinkedInIcon, hover: "hover:bg-[#0A66C2]" },
    { key: "instagram", label: "Instagram", url: social.instagram, Icon: InstagramIcon, hover: "hover:bg-[#E4405F]" },
    { key: "facebook", label: "Facebook", url: social.facebook, Icon: FacebookIcon, hover: "hover:bg-[#1877F2]" },
  ];

  return (
    <footer className="overflow-x-clip border-t border-dark-primary bg-dark-surface-dim pb-8 pt-12 text-dark-on-primary sm:pt-16">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 sm:gap-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {/* Brand Info */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-dark-on-primary/30 bg-white p-1 shadow-lg">
                <Image
                  src="/GII.png"
                  alt="Global Infotech India Logo"
                  width={40}
                  height={40}
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
              <span className="font-headline text-base font-bold text-dark-on-primary">
                Global Infotech India
              </span>
            </div>
            <p className="font-body text-sm leading-relaxed text-dark-on-primary-container">
              Smart, Secure and Scalable IT solutions helping businesses grow globally.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {socialItems.map(({ key, label, url, Icon, hover }) =>
                url ? (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border border-dark-on-primary/25 bg-dark-primary text-dark-on-primary transition-colors ${hover}`}
                  >
                    <Icon />
                  </a>
                ) : (
                  <Link
                    key={key}
                    href="/contact-section"
                    aria-label={label}
                    title={`${label} (link via Contact)`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border border-dark-on-primary/25 bg-dark-primary text-dark-on-primary transition-colors ${hover}`}
                  >
                    <Icon />
                  </Link>
                )
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-3">
            <h3 className="font-headline text-base font-semibold text-dark-on-primary">
              Quick Links
            </h3>
            <ul className="flex flex-col gap-2 font-body text-sm text-dark-on-primary-container">
              <li><Link href="/" className="transition-colors hover:text-white">Home</Link></li>
              <li><Link href="/about" className="transition-colors hover:text-white">About</Link></li>
              <li><Link href="/portfolio" className="transition-colors hover:text-white">Portfolio</Link></li>
              <li><Link href="/contact-section" className="transition-colors hover:text-white">Contact</Link></li>
              <li><Link href="/privacy_policy" className="transition-colors hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms_and_condition" className="transition-colors hover:text-white">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div className="flex flex-col gap-3">
            <h3 className="font-headline text-base font-semibold text-dark-on-primary">
              Services
            </h3>
            <ul className="flex flex-col gap-2 font-body text-sm text-dark-on-primary-container">
              <li><Link href="/services" className="transition-colors hover:text-white">Web Development</Link></li>
              <li><Link href="/services" className="transition-colors hover:text-white">App Development</Link></li>
              <li><Link href="/resell" className="transition-colors hover:text-white">SaaS &amp; ERP Solutions</Link></li>
              <li><Link href="/services/cybersecurity" className="transition-colors hover:text-white">Cybersecurity</Link></li>
              <li><Link href="/services/it-consulting" className="transition-colors hover:text-white">IT Consulting</Link></li>
              <li><Link href="/services/digital-marketing" className="transition-colors hover:text-white">Digital Marketing</Link></li>
            </ul>
          </div>

          {/* Contact Us */}
          <div className="flex flex-col gap-3">
            <h3 className="font-headline text-base font-semibold text-dark-on-primary">
              Contact Us
            </h3>
            <ul className="flex flex-col gap-3 font-body text-sm text-dark-on-primary-container">
              <li className="flex items-start gap-2.5">
                <MapPin size={17} className="mt-0.5 shrink-0 text-red-on-dark" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={17} className="shrink-0 text-red-on-dark" />
                <a href={`mailto:${email}`} className="break-all transition-colors hover:text-white">
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={17} className="shrink-0 text-red-on-dark" />
                <a href={`tel:${phone.replace(/\s+/g, "")}`} className="tabular-nums transition-colors hover:text-white">
                  {phone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-dark-on-primary/20 pt-6 text-center font-body text-xs font-semibold text-dark-on-primary-container sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} Global Infotech India Pvt. Ltd. — All Rights Reserved</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy_policy" className="transition-colors hover:text-white">Privacy Policy</Link>
            <Link href="/terms_and_condition" className="transition-colors hover:text-white">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
