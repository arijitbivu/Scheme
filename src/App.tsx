import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Builder from "./pages/Builder.tsx";
import AdvancedBuilder from "./pages/AdvancedBuilder.tsx";
import Simulation from "./pages/Simulation.tsx";
import Comparison from "./pages/Comparison.tsx";
import Recommendations from "./pages/Recommendations.tsx";
import Templates from "./pages/Templates.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/builder" element={<Builder />} />
          <Route path="/builder/advanced" element={<AdvancedBuilder />} />
          <Route path="/simulation" element={<Simulation />} />
          <Route path="/comparison" element={<Comparison />} />
          <Route path="/recommendations" element={<Recommendations />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
