import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { NotificationProvider } from './hooks/useNotifications';
import { DashboardLayout } from './layouts/DashboardLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { Dashboard } from './pages/Dashboard';
import { ContentCreator } from './pages/ContentCreator';
import { ContentCalendar } from './pages/ContentCalendar';
import { Analytics } from './pages/Analytics';
import { Settings } from './pages/Settings';
import { Team } from './pages/Team';
import { Posts } from './pages/Posts';
import { SocialConnections } from './pages/SocialConnections';
import { Billing } from './pages/Billing';
import { Notifications } from './pages/Notifications';
import { Landing } from './pages/Landing';
import { Pricing } from './pages/Pricing';
import { Login } from './pages/auth/Login';
import { Signup } from './pages/auth/Signup';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { ResetPassword } from './pages/auth/ResetPassword';
import { VerifyEmail } from './pages/auth/VerifyEmail';
import GoogleCallback from './pages/GoogleCallback';
import FacebookCallback from './pages/auth/FacebookCallback';
import XCallback from './pages/auth/XCallback';
import LinkedInCallback from './pages/auth/LinkedInCallback';
import TikTokCallbackAuth from './pages/auth/TikTokCallback';
import TikTokCallback from './pages/TikTokCallback';
import SocialCallback from './pages/SocialCallback';

function App() {
  const { loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <NotificationProvider>
      <Routes>
        {/* Landing page as the default route */}
        <Route path="/" element={<Landing />} />
        
        {/* Public Routes */}
        <Route path="/pricing" element={<Pricing />} />
        
        {/* Auth Routes */}
        <Route path="/auth/*" element={<AuthLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="verify-email" element={<VerifyEmail />} />
        </Route>
        
        {/* OAuth Callback Routes for Customer Authentication */}
        <Route path="callback" element={<GoogleCallback />} />
        <Route path="/auth/callback/facebook" element={<FacebookCallback />} />
        <Route path="/auth/callback/x" element={<XCallback />} />
        <Route path="/auth/callback/linkedin" element={<LinkedInCallback />} />
        <Route path="/auth/callback/tiktok" element={<TikTokCallbackAuth />} />
        
        {/* Social Media Platform Callbacks for Posting */}
        <Route path="/social/tiktok/callback" element={<TikTokCallback />} />
        <Route path="/social/:platform/callback" element={<SocialCallback />} />

        {/* Protected Dashboard Routes */}
        {/* {isAuthenticated ? ( */}
          <Route path="/dashboard/*" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="create" element={<ContentCreator />} />
            <Route path="posts" element={<Posts />} />
            <Route path="calendar" element={<ContentCalendar />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="social-connections" element={<SocialConnections />} />
            <Route path="team" element={<Team />} />
            <Route path="billing" element={<Billing />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        {/* ) : ( */}
          <Route path="/dashboard/*" element={<Navigate to="/auth/login" replace />} />
        {/* )} */}

        {/* Catch all route - redirect to landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </NotificationProvider>
  );
}

export default App;