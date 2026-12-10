"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import ScrollProgress from "./ScrollProgress";
import WaterCursor from "./WaterCursor";
import FloatingSupportWidget from "./FloatingSupportWidget";

export default function SiteChrome({ children }) {
  const pathname = usePathname();
  const isPortal = pathname.startsWith("/admin") || pathname.startsWith("/reseller");
  return (
    <>
      {!isPortal && <ScrollProgress />}
      {!isPortal && <WaterCursor />}
      {!isPortal && <Header />}
      {!isPortal ? <div className="min-w-0 w-full overflow-x-clip">{children}</div> : children}
      {!isPortal && <Footer />}
      {!isPortal && <FloatingSupportWidget />}
    </>
  );
}
