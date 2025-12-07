import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProspectsPage } from './pages/ProspectsPage';
import { TrainingPage } from './pages/TrainingPage';
import { TrainingManagementPage } from './pages/TrainingManagementPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { ActivityPage } from './pages/ActivityPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/prospects" element={<ProspectsPage />} />
                    <Route path="/onboarding" element={<OnboardingPage />} />
                    <Route path="/training" element={<TrainingPage />} />
                    <Route path="/training/manage" element={<TrainingManagementPage />} />
                    <Route path="/users" element={<UserManagementPage />} />
                    <Route path="/leaderboard" element={<LeaderboardPage />} />
                    <Route path="/activity" element={<ActivityPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
