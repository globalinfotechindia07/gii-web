"use client";

import Link from "next/link";
import {
  ArrowRight, CheckCircle2, Cloud, Code, Cpu, Server, Settings, Smartphone,
} from "lucide-react";
import { ScrollReveal, StaggerGrid, StaggerItem, TypewriterHeading, WordReveal } from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

const SERVICES = [
  {
    icon: Code,
    title: "Web Development",
    subtitle: "Modern Full-Stack",
    description:
      "High-performance, fully responsive websites and web applications built with cutting-edge frameworks tailored for your business goals.",
    features: [
      "Custom Website & Web App Development",
      "Responsive Design for All Devices",
      "E-Commerce & Payment Integration",
      "CMS & Admin Panel Development",
      "SEO-Friendly Architecture",
    ],
  },
  {
    icon: Smartphone,
    title: "App Development",
    subtitle: "iOS & Android",
    description:
      "Native and cross-platform mobile applications for iOS and Android using Flutter & React Native — fast, beautiful, and reliable.",
    features: [
      "iOS & Android Development",
      "Flutter & React Native",
      "UI/UX Design & Prototyping",
      "App Store Deployment",
      "Post-Launch Support",
    ],
  },
  {
    icon: Cloud,
    title: "SaaS & ERP Solutions",
    subtitle: "Cloud Platforms",
    description:
      "Scalable cloud-based SaaS platforms and ERP systems that digitize and automate your entire business operations.",
    features: [
      "Custom ERP Development",
      "School Management Systems",
      "Multi-Module SaaS Platforms",
      "Cloud Hosting & Deployment",
      "Role-Based Access & Dashboards",
    ],
  },
  {
    icon: Settings,
    title: "IT Consulting & Automation",
    subtitle: "Digital Strategy",
    description:
      "Strategic IT consulting and workflow automation to align your technology infrastructure with your business objectives.",
    features: [
      "Digital Transformation Strategy",
      "Workflow & Process Automation",
      "IT Infrastructure Planning",
      "Technology Stack Advisory",
      "Cost Optimization & ROI Planning",
    ],
  },
  {
    icon: Cpu,
    title: "AI & Machine Learning",
    subtitle: "Intelligent Systems",
    description:
      "Advanced AI-powered solutions to automate processes, analyze data, and drive smarter business decisions with intelligent systems.",
    features: [
      "Custom AI Model Development",
      "Machine Learning Integration",
      "Chatbots & Virtual Assistants",
      "Predictive Analytics & Forecasting",
      "Computer Vision & NLP Solutions",
    ],
  },
  {
    icon: Server,
    title: "Cloud & DevOps",
    subtitle: "Reliable Infrastructure",
    description:
      "Reliable cloud infrastructure and DevOps practices to ensure scalable, secure, and high-performance deployment of your applications.",
    features: [
      "AWS, Azure & Google Cloud Deployment",
      "CI/CD Pipeline Setup",
      "Docker & Kubernetes Containerization",
      "Server Monitoring & Optimization",
      "Backup, Scaling & Disaster Recovery",
    ],
  },
];

export default function OurServices() {
  return (
    <main className="min-h-screen bg-dark-background text-dark-on-surface">
      {/* Header Banner */}
      <section className="relative overflow-hidden border-b border-dark-outline-variant bg-gradient-to-b from-dark-background via-dark-surface to-dark-background py-16 lg:py-20">
        <TechBackground variant="hero" />
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-4 px-3 text-center sm:px-5 lg:px-6">
          <span className="rounded-full bg-dark-primary px-4 py-1.5 font-body text-xs font-bold uppercase tracking-widest text-dark-on-primary shadow-md">
            Our Services
          </span>
          <TypewriterHeading
            as="h1"
            immediate
            speed={48}
            text="Enterprise IT & Software Services"
            highlight="IT & Software"
            className="font-headline text-4xl font-extrabold tracking-tight text-dark-on-surface sm:text-5xl"
          />
          <WordReveal
            text="End-to-end engineering, cloud infrastructure, and intelligent automation designed to help businesses scale securely."
            className="max-w-2xl font-body text-base leading-relaxed text-dark-on-surface-variant sm:text-lg"
          />
        </div>
      </section>

      {/* Services Grid */}
      <section className="relative overflow-hidden bg-dark-surface py-16 lg:py-20">
        <TechBackground variant="subtle" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
          <StaggerGrid className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, idx) => {
              const Icon = service.icon;
              return (
                <StaggerItem key={service.title} index={idx} className="h-full">
                  <article className="flex h-full flex-col justify-between gap-5 rounded-xl border border-dark-outline-variant bg-dark-surface-container p-7 shadow-lg transition-colors duration-150 hover:border-dark-primary">
                    <div className="flex flex-col gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-md border border-dark-primary bg-dark-primary text-dark-on-primary shadow-md">
                        <Icon size={24} />
                      </div>
                      <header>
                        <h2 className="font-headline text-xl font-bold text-dark-on-surface">
                          {service.title}
                        </h2>
                        <p className="mt-1 font-body text-xs font-bold uppercase tracking-wider text-brand-red">
                          {service.subtitle}
                        </p>
                      </header>
                      <p className="font-body text-sm leading-relaxed text-dark-on-surface-variant">
                        {service.description}
                      </p>
                      <ul className="flex flex-col gap-2 border-t border-dark-outline-variant/50 pt-3 font-body text-sm text-dark-on-surface-variant">
                        {service.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-dark-primary" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href="/contact-section"
                      className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-dark-primary transition-colors hover:text-brand-red"
                    >
                      <span>Discuss this service</span>
                      <ArrowRight size={15} />
                    </Link>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          {/* CTA */}
          <ScrollReveal direction="scale">
            <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-xl border border-dark-primary bg-gradient-to-r from-dark-secondary-container via-dark-primary to-dark-primary-container p-8 text-white shadow-xl md:flex-row md:p-10">
              <div>
                <h2 className="font-headline text-2xl font-bold text-white sm:text-3xl">
                  Need a Custom <span className="text-red-on-dark">Software Solution?</span>
                </h2>
                <p className="mt-2 font-body text-sm text-dark-on-primary-container sm:text-base">
                  Talk to our architects for a free consultation and project roadmap.
                </p>
              </div>
              <Link
                href="/contact-section"
                className="inline-flex shrink-0 items-center gap-2 rounded-md bg-gradient-to-r from-cta-red to-cta-red-hover px-6 py-3 font-body text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-95"
              >
                <span>Get Free Consultation</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
