import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";

// Egne filer, slik at TV-en ikke laster mobilsidene.
const Join = lazy(() => import("./pages/Join.tsx"));
const Remote = lazy(() => import("./pages/Remote.tsx"));
const Suggest = lazy(() => import("./pages/Suggest.tsx"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/bli-med" element={<Join />} />
            <Route path="/bli-med/:romkode" element={<Join />} />
            <Route path="/fjernkontroll" element={<Remote />} />
            <Route path="/forslag" element={<Suggest />} />
            {/* Nye ruter legges over denne. */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
