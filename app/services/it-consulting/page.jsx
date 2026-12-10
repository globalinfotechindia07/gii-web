import ServiceDetailLayout from "../ServiceDetailLayout";

export const metadata = {
  title: "IT Consulting & Strategy - Global Infotech India",
  description:
    "Digital transformation, cloud migration roadmaps, AI workflow automation, and CTO advisory by Global Infotech India.",
};

export default function ITConsultingPage() {
  return (
    <ServiceDetailLayout
      badge="Digital Strategy"
      title="IT Consulting & Automation"
      highlight="IT Consulting"
      subtitle="Align technology with measurable business growth through cloud roadmaps, process automation, and senior engineering advisory."
      capabilities={[
        {
          title: "Digital Transformation Roadmaps",
          description:
            "Assess legacy workflows and design practical, phased modernization plans that minimize operational disruption.",
          tag: "Strategy · ROI Planning",
        },
        {
          title: "Workflow & Process Automation",
          description:
            "Eliminate manual spreadsheets and repetitive tasks using custom APIs, CRM integrations, and automated reporting.",
          tag: "API · ERP Integration",
        },
        {
          title: "Cloud Migration Advisory",
          description:
            "Move on-premise systems to AWS, Azure, or managed cloud servers with zero downtime and predictable cost.",
          tag: "AWS · Azure · Docker",
        },
        {
          title: "Architecture & Tech Stack Audit",
          description:
            "Evaluate database performance, caching, scalability bottlenecks, and frontend speed before scaling.",
          tag: "System Architecture",
        },
        {
          title: "AI & Copilot Integration",
          description:
            "Embed practical AI assistants, document parsing, and smart analytics into your existing business tools.",
          tag: "AI Workflows · RAG",
        },
        {
          title: "Dedicated CTO Advisory",
          description:
            "Ongoing technical leadership for startups, institutions, and enterprises launching new SaaS products.",
          tag: "Technical Leadership",
        },
      ]}
      deliverables={[
        "System Architecture Blueprint",
        "Technology & Vendor Evaluation",
        "Cloud Cost Optimization Plan",
        "Automation & Integration Spec",
        "Sprint & Milestone Roadmap",
        "Dedicated Advisory Sessions",
      ]}
      ctaTitle="Plan Your Next Technology Leap"
      ctaDescription="Book a free 1-on-1 consulting session with our senior architects."
    />
  );
}
