import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CycleProvider } from './contexts/CycleContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { useAuth } from './hooks/useAuth';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CalendarPage } from './pages/CalendarPage';
import { StatsPage } from './pages/StatsPage';
import { DailyLogPage } from './pages/DailyLogPage';
import { CommunityPage } from './pages/CommunityPage';
import { MessagesPage } from './pages/MessagesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SharingPage } from './pages/SharingPage';
import { SharedDataPage } from './pages/SharedDataPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { AcceptInvitationPage } from './pages/AcceptInvitationPage';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>🌸 Chargement...</div>;
    return isAuthenticated ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>🌸 Chargement...</div>;
    return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

function App() {
    return (
        <BrowserRouter>
            <ThemeProvider>
                <LanguageProvider>
                    <AuthProvider>
                        <CycleProvider>
                            <Routes>
                                <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
                                <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
                                <Route path="/sharing/accept" element={<AcceptInvitationPage />} />
                                <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                                    <Route path="/dashboard" element={<DashboardPage />} />
                                    <Route path="/calendar" element={<CalendarPage />} />
                                    <Route path="/stats" element={<StatsPage />} />
                                    <Route path="/daily-log" element={<DailyLogPage />} />
                                    <Route path="/community" element={<CommunityPage />} />
                                    <Route path="/messages" element={<MessagesPage />} />
                                    <Route path="/notifications" element={<NotificationsPage />} />
                                    <Route path="/sharing" element={<SharingPage />} />
                                    <Route path="/sharing/:sharingId" element={<SharedDataPage />} />
                                    <Route path="/profile" element={<ProfilePage />} />
                                    <Route path="/settings" element={<SettingsPage />} />
                                </Route>
                                <Route path="/" element={<Navigate to="/dashboard" />} />
                            </Routes>
                        </CycleProvider>
                    </AuthProvider>
                </LanguageProvider>
            </ThemeProvider>
        </BrowserRouter>
    );
}

export default App;
