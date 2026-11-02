import { lazy, Suspense } from 'react';
import { Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { Button, Empty } from '@douyinfe/semi-ui';
import { careerCopy } from './pages/CareerPage/copy';
import { AppHeader } from './components/layout/AppHeader';
import { LoadingComponent } from './components/Other';
import { WebsocketNotification } from './components/WebsocketNotification';
import { PlayerPhotoSync } from './components/PlayerPhotoSync';
import './App.css';

const CareerPage = lazy(() => import('./pages/CareerPage/CareerPage'));

const PlayerListPage = lazy(
  () => import('./pages/PlayerListPage/PlayerListPage'),
);
const PlayerTrendsPage = lazy(
  () => import('./pages/PlayerTrendsPage/PlayerTrendsPage'),
);
const PlayerDetailPage = lazy(
  () => import('./pages/PlayerDetailPage/PlayerDetailPage'),
);
const SettingsPage = lazy(() => import('./pages/SettingsPage/SettingsPage'));
const ChangePasswordPage = lazy(
  () => import('./pages/SettingsPage/ChangePasswordPage'),
);
const GetStartedPage = lazy(
  () => import('./pages/GetStartedPage/GetStartedPage'),
);

export default function App() {
  const navigate = useNavigate();
  return (
    <>
      <WebsocketNotification />
      <PlayerPhotoSync />
      <Routes>
        <Route
          path="/"
          element={
            <div className="app-shell">
              <AppHeader />
              <main id="main-content" className="app-content" tabIndex={-1}>
                <Suspense fallback={<LoadingComponent />}>
                  <Outlet />
                </Suspense>
              </main>
            </div>
          }
        >
          <Route index element={<CareerPage />} />
          <Route path="career" element={<CareerPage />} />
          <Route path="players" element={<PlayerListPage />} />
          <Route path="players-trends" element={<PlayerTrendsPage />} />
          <Route path="players-detail" element={<PlayerDetailPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="settings/password" element={<ChangePasswordPage />} />
          <Route path="get-started" element={<GetStartedPage />} />
          <Route
            path="*"
            element={
              <div className="page-state">
                <Empty title="404">
                  <Button theme="solid" onClick={() => navigate('/career')}>
                    {careerCopy().title}
                  </Button>
                </Empty>
              </div>
            }
          />
        </Route>
      </Routes>
    </>
  );
}
