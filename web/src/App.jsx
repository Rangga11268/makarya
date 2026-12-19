import React, { Suspense, lazy } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { SidebarLayout } from "./components/layout/SidebarLayout";
import { ToastContainer } from "./components/ui/Toast";
import { AlertModal } from "./components/ui/AlertModal";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { useAuthStore } from "./store/authStore";

// Pages
import { LandingPage } from "./pages/landing/LandingPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { DashboardPage } from "./pages/dashboard/DashboardPage";
import { BrowseProjectsPage } from "./pages/projects/BrowseProjectsPage";
import { ProjectDetailPage } from "./pages/projects/ProjectDetailPage";
import { CreateProjectPage } from "./pages/projects/CreateProjectPage";
import { ProposalBoardPage } from "./pages/proposals/ProposalBoardPage";
import { ApplyProposalPage } from "./pages/proposals/ApplyProposalPage";
import { TalentsDirectoryPage } from "./pages/talents/TalentsDirectoryPage";
import { TalentDetailPage } from "./pages/talents/TalentDetailPage";

// Code-split heavy portal, PDF, chat, and admin routes
const PortfolioPage = lazy(() =>
  import("./pages/portfolio/PortfolioPage").then((m) => ({ default: m.PortfolioPage })),
);
const ProfilePage = lazy(() =>
  import("./pages/profile/ProfilePage").then((m) => ({ default: m.ProfilePage })),
);
const WalletPage = lazy(() =>
  import("./pages/wallet/WalletPage").then((m) => ({ default: m.WalletPage })),
);
const AdminDashboardPage = lazy(() =>
  import("./pages/admin/AdminDashboardPage").then((m) => ({
    default: m.AdminDashboardPage,
  })),
);
const AdminDisputePage = lazy(() =>
  import("./pages/admin/AdminDisputePage").then((m) => ({
    default: m.AdminDisputePage,
  })),
);
const ChatPage = lazy(() =>
  import("./pages/chat/ChatPage").then((m) => ({ default: m.ChatPage })),
);
const VerifyCertificatePage = lazy(() =>
  import("./pages/certificates/VerifyCertificatePage").then((m) => ({
    default: m.VerifyCertificatePage,
  })),
);
const HelpPage = lazy(() =>
  import("./pages/help/HelpPage").then((m) => ({ default: m.HelpPage })),
);

function ScrollToTop() {
  const { pathname } = useLocation();

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

// Public Layout with Standard Top Navbar and Footer
function PublicLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-canvas text-dark-900">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  const { isAuthenticated, user } = useAuthStore();
  const userRole = user?.role?.toUpperCase();

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
            Memuat halaman...
          </div>
        }
      >
        <Routes>
        {/* ========================================================= */}
        {/* 1. PUBLIC GUEST ROUTES (Standard Navbar + Footer) */}
        {/* ========================================================= */}
        <Route element={<PublicLayout />}>
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <Navigate
                  to={userRole === "ADMIN" ? "/admin" : "/dashboard"}
                  replace
                />
              ) : (
                <LandingPage />
              )
            }
          />
          <Route
            path="/login"
            element={
              isAuthenticated ? (
                <Navigate
                  to={userRole === "ADMIN" ? "/admin" : "/dashboard"}
                  replace
                />
              ) : (
                <LoginPage />
              )
            }
          />
          <Route
            path="/register"
            element={
              isAuthenticated ? (
                <Navigate
                  to={userRole === "ADMIN" ? "/admin" : "/dashboard"}
                  replace
                />
              ) : (
                <RegisterPage />
              )
            }
          />

          <Route
            path="/certificates/verify/:credentialId"
            element={<VerifyCertificatePage />}
          />
          <Route path="/help" element={<HelpPage />} />

          {/* Guest Explore Access */}
          {!isAuthenticated && (
            <>
              <Route path="/projects" element={<BrowseProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/talents" element={<TalentsDirectoryPage />} />
              <Route path="/talents/:id" element={<TalentDetailPage />} />
            <Route path="/help" element={<HelpPage />} />
            </>
          )}
        </Route>

        {/* ========================================================= */}
        {/* 2. AUTHENTICATED PORTAL ROUTES */}
        {/* ========================================================= */}
        <Route
          element={
            <ProtectedRoute
              allowedRoles={["MHS", "MAHASISWA", "UMKM", "ADMIN"]}
            />
          }
        >
          {/* Standalone Full-Screen Chat (Tanpa Navbar & Header / BottomNav) */}
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/chat/:projectId" element={<ChatPage />} />

          <Route element={<SidebarLayout />}>
            {/* Authenticated Explore Pages with Sidebar */}
            <Route path="/projects" element={<BrowseProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/talents" element={<TalentsDirectoryPage />} />
            <Route path="/talents/:id" element={<TalentDetailPage />} />
            <Route path="/help" element={<HelpPage />} />

            {/* UMKM Exclusive */}
            <Route element={<ProtectedRoute allowedRoles={["UMKM"]} />}>
              <Route path="/projects/new" element={<CreateProjectPage />} />
            </Route>

            {/* Mahasiswa Exclusive */}
            <Route
              element={<ProtectedRoute allowedRoles={["MHS", "MAHASISWA"]} />}
            >
              <Route
                path="/projects/:id/apply"
                element={<ApplyProposalPage />}
              />
            </Route>

            {/* Shared Authenticated Workspaces */}
            <Route
              element={
                <ProtectedRoute allowedRoles={["MHS", "MAHASISWA", "UMKM"]} />
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/proposals" element={<ProposalBoardPage />} />
              <Route
                path="/proposals/:projectId"
                element={<ProposalBoardPage />}
              />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/wallet" element={<WalletPage />} />
            </Route>

            {/* Admin Exclusive */}
            <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/disputes" element={<AdminDisputePage />} />
            </Route>
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>

      <ToastContainer />
      <AlertModal />
    </BrowserRouter>
  );
}
