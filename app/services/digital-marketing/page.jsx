import ServiceDetailLayout from "../ServiceDetailLayout";

export const metadata = {
  title: "Digital Marketing & SEO - Global Infotech India",
  description:
    "Technical SEO, Google Ads, Meta campaigns, and conversion analytics by Global Infotech India.",
};

export default function DigitalMarketingPage() {
  return (
    <ServiceDetailLayout
      badge="Growth & SEO"
      title="Digital Marketing & Growth"
      highlight="Digital Marketing"
      subtitle="Drive qualified leads, higher search rankings, and measurable ROI with data-backed SEO, paid campaigns, and conversion optimization."
      capabilities={[
        {
          title: "Technical & Local SEO",
          description:
            "Core Web Vitals optimization, schema markup, keyword strategy, and Google Business Profile growth to rank higher.",
          tag: "On-Page · Schema · Local SEO",
        },
        {
          title: "Google Ads & Search PPC",
          description:
            "High-intent search and display campaigns engineered for lower cost-per-lead and transparent conversion tracking.",
          tag: "Google Ads · Lead Gen",
        },
        {
          title: "Social Media & Meta Ads",
          description:
            "Targeted Instagram, Facebook, and LinkedIn campaigns with engaging creatives that build brand authority.",
          tag: "Meta · LinkedIn Ads",
        },
        {
          title: "Content & Brand Strategy",
          description:
            "Landing page copy, blog ecosystems, and product positioning tailored to convert B2B and B2C buyers.",
          tag: "Copywriting · Funnels",
        },
        {
          title: "Conversion Rate Optimization",
          description:
            "A/B testing, heatmap insights, and landing page refinements that turn existing traffic into inquiries.",
          tag: "CRO · Landing Pages",
        },
        {
          title: "Analytics & Monthly Reporting",
          description:
            "Clear GA4, Search Console, and lead-attribution dashboards so you always know what drives revenue.",
          tag: "GA4 · Attribution",
        },
      ]}
      deliverables={[
        "Full Website SEO Audit",
        "Keyword & Competitor Map",
        "Ad Campaign Setup & Creatives",
        "GA4 & Conversion Pixel Setup",
        "High-Converting Landing Copy",
        "Monthly ROI Performance Report",
      ]}
      ctaTitle="Accelerate Your Brand Visibility"
      ctaDescription="Partner with our growth team to generate consistent, qualified leads."
    />
  );
}
