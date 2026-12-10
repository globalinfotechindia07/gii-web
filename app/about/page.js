import React from "react";
import About from "./About";
import Map from "./Map";
import DigitalIndia from "./DigitalIndia";
import Value from "./Value";

export const metadata = {
  title: "About Us - Global Infotech India",
  description:
    "Learn about Global Infotech India — our mission, Digital India initiatives, core values, and Nagpur headquarters.",
};

export default function AboutPage() {
  return (
    <main>
      <About />
      <DigitalIndia />
      <Value />
      <Map />
    </main>
  );
}
