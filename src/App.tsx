import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ManualBilling from "./pages/ManualBilling";
import VoiceBilling from "./pages/VoiceBilling";
import BillView from "./pages/BillView";
import RatesManagement from "./pages/RatesManagement";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ManualBilling />} />
          <Route path="/voice" element={<VoiceBilling />} />
          <Route path="/bill" element={<BillView />} />
          <Route path="/rates" element={<RatesManagement />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
