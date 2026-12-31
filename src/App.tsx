import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { EnhancedSecurityProvider } from "@/components/security/EnhancedSecurityProvider";
import { AnalyticsProvider } from "@/components/AnalyticsTracker";
import { AdminUniversalAccess } from "@/components/AdminUniversalAccess";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { RoleBasedRedirect } from "@/components/RoleBasedRedirect";

// Page imports
import Index from "./pages/Index";
import ResetPassword from "./pages/ResetPassword";
import { AuthPage } from "./pages/Auth";
import { UnauthorizedPage } from "./pages/Unauthorized";
import { PassengerDashboard } from "./components/dashboards/PassengerDashboard";
import { DriverDashboard } from "./components/dashboards/DriverDashboard";
import { OwnerDashboard } from "./components/dashboards/OwnerDashboard";
import { MarshallDashboard } from "./components/dashboards/MarshallDashboard";
import { AdminDashboard } from "./components/dashboards/AdminDashboard";
import { PoliceDashboard } from "./components/dashboards/PoliceDashboard";
import { AdminSassaVerifications } from "./pages/AdminSassaVerifications";
import BusinessPortal from "./pages/BusinessPortal";
import CommunitySafetyPortal from "./pages/CommunitySafetyPortal";
import PassengerRecruitment from "./pages/PassengerRecruitment";
import NotFound from "./pages/NotFound";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import { PaymentSuccess } from "./pages/PaymentSuccess";
import { PaymentCancelled } from "./pages/PaymentCancelled";
import { RoleAuth } from "./pages/RoleAuth";
import RegisterComplete from "./pages/RegisterComplete";
import { SafeMode } from "./pages/SafeMode";
import { Compliance } from "./pages/Compliance";
import { RegulatoryRegistration } from "./pages/RegulatoryRegistration";
import OperatingLicenseApplication from "./pages/OperatingLicenseApplication";
import Form9A from "./pages/Form9A";
import CIPCTracker from "./pages/CIPCTracker";
import InsuranceShortlist from "./pages/InsuranceShortlist";
import CommunityAnnouncements from "./pages/CommunityAnnouncements";
import FleetVehiclesDashboard from "./pages/FleetVehiclesDashboard";
import DashcamDashboard from "./pages/DashcamDashboard";
import RideGuest from "./pages/RideGuest";

import InvestorPortal from "./pages/InvestorPortal";
import InvestorRoom from "./pages/InvestorRoom";
import { InvestorRoute } from "./components/investor/InvestorRoute";
import InvestorAccessAdmin from "./pages/InvestorAccessAdmin";
import InvestorR2MFleet from "./pages/InvestorR2MFleet";
import InvestorHardwareOnly from "./pages/InvestorHardwareOnly";
import InvestorScaleFunding from "./pages/InvestorScaleFunding";
import InvestorHybridFunding from "./pages/InvestorHybridFunding";
import InvestorBareMinimum from "./pages/InvestorBareMinimum";
import InvestorEswatini from "./pages/InvestorEswatini";
import LegalNDA from "./pages/LegalNDA";
import LegalRevenueShareAgreement from "./pages/LegalRevenueShareAgreement";
import DOTPresentation from "./pages/DOTPresentation";
import DOTRoadCompetencyPilot from "./pages/DOTRoadCompetencyPilot";
import FranchiseOptions from "./pages/FranchiseOptions";
import InfringementMonitoring from "./pages/InfringementMonitoring";
import TrafficBrain from "./pages/TrafficBrain";
import CostBreakdown from "./pages/CostBreakdown";
import IntelHub from "./pages/IntelHub";
import WhyJoin from "./pages/WhyJoin";
import OwnerPitch from "./pages/OwnerPitch";
import LiveTrack from "./pages/LiveTrack";
import PassengerRights from "./pages/PassengerRights";
import DriveToOwn from "./pages/DriveToOwn";
import DriveToOwnVsMoove from "./pages/DriveToOwnVsMoove";
import MarshalRadio from "./pages/MarshalRadio";
import EersterustPilot from "./pages/EersterustPilot";
import DriverHopper from "./pages/DriverHopper";
import QuickHail from "./pages/QuickHail";
import RemoteConcept from "./pages/RemoteConcept";
import OAuthConsent from "./pages/OAuthConsent";
import PatentStateMachineDisclosure from "./pages/PatentStateMachineDisclosure";
import { GlobalPanicButton } from "./components/GlobalPanicButton";
import { GlobalHeader } from "./components/GlobalHeader";
import { InitiativeSeparationGuard } from "./components/dev/InitiativeSeparationGuard";
import { FloatingHailFAB } from "./components/hailing/FloatingHailFAB";
import { ReactHealthMonitor } from "./components/dev/ReactHealthMonitor";
import { PerformanceProfiler } from "./components/dev/PerformanceProfiler";
import { StateDebugger } from "./components/dev/StateDebugger";
import { NetworkMonitor } from "./components/dev/NetworkMonitor";
import { ComponentTreeVisualizer } from "./components/dev/ComponentTreeVisualizer";
import { AccessibilityAuditor } from "./components/dev/AccessibilityAuditor";
import { TimeTravelDebugger } from "./components/dev/TimeTravelDebugger";
import { ResponsiveDesignTester } from "./components/dev/ResponsiveDesignTester";
import { BundleSizeAnalyzer } from "./components/dev/BundleSizeAnalyzer";
import { CSSInspector } from "./components/dev/CSSInspector";
import { ReactHooksProfiler } from "./components/dev/ReactHooksProfiler";

const queryClient = new QueryClient();

const App = () => {
  console.log('App component rendering');
  
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AnalyticsProvider>
          <AdminUniversalAccess>
            <BrowserRouter>
              <EnhancedSecurityProvider>
                <Toaster />
                <Sonner />
                <GlobalHeader />
                <Routes>
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/register-complete" element={<RegisterComplete />} />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />
                <Route path="/payment-success" element={<PaymentSuccess />} />
                <Route path="/payment-cancelled" element={<PaymentCancelled />} />
                <Route path="/auth/:role" element={<RoleAuth />} />
                <Route path="/safe" element={<SafeMode />} />
                <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
                <Route path="/" element={<Index />} />
                <Route path="/ride" element={<RideGuest />} />
                <Route path="/dashboard" element={

                  <ProtectedRoute>
                    <RoleBasedRedirect />
                  </ProtectedRoute>
                } />
                <Route path="/passenger" element={
                  <ProtectedRoute requiredRole={['passenger', 'admin']}>
                    <PassengerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/hail" element={<QuickHail />} />
                <Route path="/remote" element={<ProtectedRoute requiredRole={['admin']}><RemoteConcept /></ProtectedRoute>} />
                <Route path="/driver/hopper" element={
                  <ProtectedRoute requiredRole={['driver', 'admin']}>
                    <DriverHopper />
                  </ProtectedRoute>
                } />
                <Route path="/driver" element={
                  <ProtectedRoute requiredRole={['driver', 'admin']}>
                    <DriverDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/owner" element={
                  <ProtectedRoute requiredRole={['owner', 'admin']}>
                    <OwnerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/marshall" element={
                  <ProtectedRoute requiredRole={['marshall', 'admin']}>
                    <MarshallDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin" element={
                  <ProtectedRoute requiredRole={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin/sassa-verifications" element={
                  <ProtectedRoute requiredRole={['admin']}>
                    <AdminSassaVerifications />
                  </ProtectedRoute>
                } />
                <Route path="/police" element={
                  <ProtectedRoute requiredRole={['police', 'admin']}>
                    <PoliceDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/business-portal" element={<ProtectedRoute requiredRole={['admin']}><BusinessPortal /></ProtectedRoute>} />
                <Route path="/community-safety" element={<CommunitySafetyPortal />} />
                <Route path="/passenger-recruitment" element={<PassengerRecruitment />} />
                <Route path="/compliance" element={<ProtectedRoute requiredRole={['admin']}><Compliance /></ProtectedRoute>} />
                <Route path="/regulatory-registration" element={<ProtectedRoute requiredRole={['admin']}><RegulatoryRegistration /></ProtectedRoute>} />
                <Route path="/operating-license-application" element={<ProtectedRoute requiredRole={['admin']}><OperatingLicenseApplication /></ProtectedRoute>} />
                <Route path="/form-9a" element={<ProtectedRoute requiredRole={['admin']}><Form9A /></ProtectedRoute>} />
                <Route path="/cipc-tracker" element={<ProtectedRoute requiredRole={['admin']}><CIPCTracker /></ProtectedRoute>} />
                <Route path="/patent-state-machine" element={<ProtectedRoute requiredRole={['admin']}><PatentStateMachineDisclosure /></ProtectedRoute>} />

                <Route path="/insurance-shortlist" element={<ProtectedRoute requiredRole={['admin']}><InsuranceShortlist /></ProtectedRoute>} />
                <Route path="/community-announcements" element={<CommunityAnnouncements />} />
                <Route path="/fleet-vehicles" element={<ProtectedRoute requiredRole={['admin', 'owner']}><FleetVehiclesDashboard /></ProtectedRoute>} />
                <Route path="/dashcam" element={<ProtectedRoute requiredRole={['admin', 'owner']}><DashcamDashboard /></ProtectedRoute>} />
                <Route path="/investor-room" element={<InvestorRoom />} />
                <Route path="/investor-access" element={
                  <ProtectedRoute requiredRole={['admin']}>
                    <InvestorAccessAdmin />
                  </ProtectedRoute>
                } />
                <Route path="/investor" element={<InvestorRoute><InvestorPortal /></InvestorRoute>} />
                <Route path="/investor/r2m-fleet" element={<InvestorRoute><InvestorR2MFleet /></InvestorRoute>} />
                <Route path="/investor/hardware-only" element={<InvestorRoute><InvestorHardwareOnly /></InvestorRoute>} />
                <Route path="/investor/scale-funding" element={<InvestorRoute><InvestorScaleFunding /></InvestorRoute>} />
                <Route path="/investor/hybrid-funding" element={<InvestorRoute><InvestorHybridFunding /></InvestorRoute>} />
                <Route path="/investor/bare-minimum" element={<ProtectedRoute requiredRole={['admin']}><InvestorBareMinimum /></ProtectedRoute>} />

                <Route path="/investor/eswatini" element={<InvestorRoute><InvestorEswatini /></InvestorRoute>} />
                <Route path="/legal/nda" element={<InvestorRoute><LegalNDA /></InvestorRoute>} />
                <Route path="/legal/revenue-share" element={<InvestorRoute><LegalRevenueShareAgreement /></InvestorRoute>} />
                <Route path="/dot-presentation" element={<InvestorRoute><DOTPresentation /></InvestorRoute>} />
                <Route path="/franchise-options" element={<InvestorRoute><FranchiseOptions /></InvestorRoute>} />
                <Route path="/dot-road-competency-pilot" element={<ProtectedRoute requiredRole={['admin']}><DOTRoadCompetencyPilot /></ProtectedRoute>} />
                <Route path="/cost-breakdown" element={<ProtectedRoute requiredRole={['admin']}><CostBreakdown /></ProtectedRoute>} />
                <Route path="/infringement-monitoring" element={
                  <ProtectedRoute requiredRole={['admin', 'owner', 'police', 'marshall']}>
                    <InfringementMonitoring />
                  </ProtectedRoute>
                } />
                <Route path="/traffic-brain" element={
                  <ProtectedRoute requiredRole={['admin', 'marshall']}>
                    <TrafficBrain />
                  </ProtectedRoute>
                } />
                <Route path="/intel-hub" element={
                  <ProtectedRoute requiredRole={['admin', 'owner']}>
                    <IntelHub />
                  </ProtectedRoute>
                } />
                <Route path="/why-join" element={<WhyJoin />} />
                <Route path="/owner-pitch" element={<OwnerPitch />} />
                <Route path="/track/:driverId" element={<LiveTrack />} />
                <Route path="/passenger-rights" element={<PassengerRights />} />
                <Route path="/drive-to-own" element={<ProtectedRoute requiredRole={['admin']}><DriveToOwn /></ProtectedRoute>} />
                <Route path="/drive-to-own/vs-moove" element={<ProtectedRoute requiredRole={['admin']}><DriveToOwnVsMoove /></ProtectedRoute>} />
                <Route path="/marshal-radio" element={<ProtectedRoute requiredRole={['admin', 'marshall']}><MarshalRadio /></ProtectedRoute>} />
                <Route path="/pilot" element={<InvestorRoute><EersterustPilot /></InvestorRoute>} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
                <FloatingHailFAB />
                <GlobalPanicButton />
                <InitiativeSeparationGuard />
                {/* Dev tools disabled by default to prevent React conflicts */}
                {/* Uncomment only the tools you need, not all at once */}
                {/* <ReactHealthMonitor /> */}
                {/* <PerformanceProfiler /> */}
                {/* <StateDebugger /> */}
                {/* <NetworkMonitor /> */}
                {/* <ComponentTreeVisualizer /> */}
                {/* <AccessibilityAuditor /> */}
                {/* <TimeTravelDebugger /> */}
                {/* <ResponsiveDesignTester /> */}
                {/* <BundleSizeAnalyzer /> */}
                {/* <CSSInspector /> */}
                {/* <ReactHooksProfiler /> */}
              </EnhancedSecurityProvider>
            </BrowserRouter>
          </AdminUniversalAccess>
        </AnalyticsProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
