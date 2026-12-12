import { Navigate, Route, Routes } from 'react-router-dom';
import FeedbackWidget from './components/ui/FeedbackWidget';
import PublicLayout from './components/layout/PublicLayout';
import DashboardShell from './components/layout/DashboardShell';
import ProtectedRoute from './components/layout/ProtectedRoute';
import ScrollToTop from './components/layout/ScrollToTop';
import VisitTracker from './components/layout/VisitTracker';
import CommandPalette from './components/ui/CommandPalette';

import Home from './pages/public/Home';
import Programs from './pages/public/Programs';
import About from './pages/public/About';
import Team from './pages/public/Team';
import Projects from './pages/public/Projects';
import Events from './pages/public/Events';
import EventDetail from './pages/public/EventDetail';
import Hackfest from './pages/public/Hackfest';
import Register from './pages/public/Register';
import Leaderboard from './pages/public/Leaderboard';
import Contact from './pages/public/Contact';
import Login from './pages/public/Login';
import Signup from './pages/public/Signup';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';
import NotFound from './pages/public/NotFound';
import Certificate from './pages/public/Certificate';
import CodeOfConduct from './pages/public/CodeOfConduct';
import RulesRubric from './pages/public/RulesRubric';
import SponsorPackages from './pages/public/SponsorPackages';
import PastEditions from './pages/public/PastEditions';
import TeamFinder from './pages/public/TeamFinder';
import MemberDirectory from './pages/public/MemberDirectory';
import Unsubscribe from './pages/public/Unsubscribe';

import ParticipantDashboard from './pages/participant/Dashboard';
import MyTeam from './pages/participant/MyTeam';
import SubmitProject from './pages/participant/SubmitProject';

import JudgeScoring from './pages/judge/Scoring';

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminHackathon from './pages/admin/AdminHackathon';
import AdminEvents from './pages/admin/AdminEvents';
import AdminTeams from './pages/admin/AdminTeams';
import AdminSubmissions from './pages/admin/AdminSubmissions';
import AdminJudges from './pages/admin/AdminJudges';
import AdminLeaderboard from './pages/admin/AdminLeaderboard';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';
import AdminMessages from './pages/admin/AdminMessages';
import AdminFeedback from './pages/admin/AdminFeedback';
import AdminNewsletter from './pages/admin/AdminNewsletter';
import AdminUsers from './pages/admin/AdminUsers';
import AdminSettings from './pages/admin/AdminSettings';
import AdminContent from './pages/admin/AdminContent';

import { ADMIN_NAV, JUDGE_NAV, PARTICIPANT_NAV } from './utils/constants';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <VisitTracker />
      <CommandPalette />
      <FeedbackWidget />
      <Routes>
        {/* Someone may open the raw file path — send them to the home page. */}
        <Route path="index.html" element={<Navigate to="/" replace />} />

        {/* Standalone print page — no site chrome, so PDFs stay clean. */}
        <Route path="certificate/:code" element={<Certificate />} />

        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="programs" element={<Programs />} />
          <Route path="about" element={<About />} />
          <Route path="team" element={<Team />} />
          <Route path="projects" element={<Projects />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:slug" element={<EventDetail />} />
          <Route path="hackfest" element={<Hackfest />} />
          <Route path="register" element={<Register />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="contact" element={<Contact />} />
          <Route path="code-of-conduct" element={<CodeOfConduct />} />
          <Route path="rules-rubric" element={<RulesRubric />} />
          <Route path="sponsor-packages" element={<SponsorPackages />} />
          <Route path="past-editions" element={<PastEditions />} />
          <Route path="team-finder" element={<TeamFinder />} />
          <Route path="member-directory" element={<MemberDirectory />} />
          <Route path="unsubscribe" element={<Unsubscribe />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={['participant', 'admin']}>
              <DashboardShell nav={PARTICIPANT_NAV} />
            </ProtectedRoute>
          }
        >
          <Route index element={<ParticipantDashboard />} />
          <Route path="my-team" element={<MyTeam />} />
          <Route path="submit" element={<SubmitProject />} />
        </Route>

        <Route
          path="/judge"
          element={
            <ProtectedRoute roles={['judge', 'admin']}>
              <DashboardShell nav={JUDGE_NAV} />
            </ProtectedRoute>
          }
        >
          <Route index element={<JudgeScoring />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <DashboardShell nav={ADMIN_NAV} />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="hackathon" element={<AdminHackathon />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="teams" element={<AdminTeams />} />
          <Route path="submissions" element={<AdminSubmissions />} />
          <Route path="judges" element={<AdminJudges />} />
          <Route path="leaderboard" element={<AdminLeaderboard />} />
          <Route path="content" element={<AdminContent />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="feedback" element={<AdminFeedback />} />
          <Route path="newsletter" element={<AdminNewsletter />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </>
  );
}
