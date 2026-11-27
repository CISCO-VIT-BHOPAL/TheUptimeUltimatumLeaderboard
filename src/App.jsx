import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LeaderboardProvider } from './context/LeaderboardContext.jsx';
import { AppStyles } from './styles/AppStyles.jsx';
import { ToastRegion } from './components/ToastRegion.jsx';
import { PublicPage } from './pages/PublicPage.jsx';
import { MemberPage } from './pages/MemberPage.jsx';

export function App() {
  return (
    <LeaderboardProvider>
      <AppStyles />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicPage />} />
          <Route path="/admin" element={<MemberPage />} />
          <Route path="/member" element={<Navigate to="/admin" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastRegion />
      </BrowserRouter>
    </LeaderboardProvider>
  );
}
