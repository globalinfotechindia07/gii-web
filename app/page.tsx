import React from "react";
import HeroSection from "./hero-section/HeroSection";
import ServicesSection from "./services-section/ServicesSection";
import WhatWeResellSection from "./what-we-resell-section/WhatWeResellSection";
//import ProductsSection from "./products-section/ProductsSection";
import ClientsSection from "./clients-section/ClientsSection";
import PartnersSection from "./partners-section/PartnersSection";
//import ContactSection from "./contact-section/ContactSection";
import Connect from "./connect/Connect";
import WhyChooseUsHeader from "./why-choose-us/WhyChooseUsHeader";
import WhyChooseUsCards from "./why-choose-us/WhyChooseUsCards";
import FAQ from "./faq/FAQ";
function page() {
  return (
    <div className="w-full overflow-x-clip">
      <title>GII Global Infotech India</title>

      <HeroSection />
      <ServicesSection />
      <WhatWeResellSection />
      {/* <ProductsSection /> */}
      <WhyChooseUsHeader />
      <WhyChooseUsCards />
      <PartnersSection />
      <ClientsSection />
      <Connect />
      {/* <ContactSection /> */}
      <FAQ/>
    </div>
  );
}

export default page;
