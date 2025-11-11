import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Hostels from "./pages/Hostels";
import Rooms from "./pages/Rooms";
import StaffPage from "./pages/Staff";
import Wardens from "./pages/Wardens";
import Visitors from "./pages/Visitors";
import Fees from "./pages/Fees";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/hostels" element={<Hostels />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/staff" element={<StaffPage />} />
            <Route path="/wardens" element={<Wardens />} />
            <Route path="/visitors" element={<Visitors />} />
            <Route path="/fees" element={<Fees />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
