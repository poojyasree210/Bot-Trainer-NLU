import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";

import Feedback from "@/pages/Feedback";
import Index from "./pages/Index";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import WorkspaceView from "./pages/WorkspaceView";
import ComparisionPage from "./pages/ComparisionPage";
import ActiveLearningPage from "./pages/ActiveLearningPage";
import AnnotationView from "./pages/AnnotationView";
import NotFound from "./pages/NotFound";
//import "./testEnv";


// Admin Pages
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminWorkspaces from "@/pages/admin/AdminWorkspaces";
import AdminModels from "@/pages/admin/AdminModels";
import AdminLogs from "@/pages/admin/AdminLogs";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              {/* Public */}
              <Route path="/" element={<Index />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />

              {/* User Area */}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/workspace/:id" element={<WorkspaceView />} />
              <Route path="/compare" element={<ComparisionPage />} />
              <Route path="/active-learning" element={<ActiveLearningPage />} />
              <Route path="/annotate" element={<AnnotationView />} />
              <Route path="/feedback" element={<Feedback />} />
              {/* Admin */}
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/workspaces" element={<AdminWorkspaces />} />
              <Route path="/admin/models" element={<AdminModels />} />
              <Route path="/admin/logs" element={<AdminLogs />} />

              {/* Fallback */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
