"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ResellSelectionProvider } from "../context/ResellSelectionContext";
import { useState } from "react";

export default function Providers({ children }) {
  const [queryClient] = useState(() => new QueryClient());
  
  return (
    <QueryClientProvider client={queryClient}>
      <ResellSelectionProvider>{children}</ResellSelectionProvider>
    </QueryClientProvider>
  );
}
