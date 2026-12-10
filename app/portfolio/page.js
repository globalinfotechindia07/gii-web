
import React from "react";
import Portfolio from "./Portfolio";
import { ProjectsSection } from "./ProjectsSection";

export const metadata = {
  title: "Portfolio - GII",
  description: "Explore projects developed by Global Infotech India.",
};

export default function PortfolioPage() {
  return (
    <main>
      <Portfolio />
      <ProjectsSection />
    </main>
  );
}
