import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Button, Empty } from '@douyinfe/semi-ui';
import { careerCopy } from './pages/CareerPage/copy';
import { AppHeader } from './components/layout/AppHeader';
import { LoadingComponent, PlayerLoadingComponent } from './components/Other';
import { WebsocketNotification } from './components/WebsocketNotification';
import { PlayerPhotoSync } from './components/PlayerPhotoSync';
import { ProAccessDialog } from './components/ProAccessDialog';
import { loadPlayerListPage, loadPlayerTrendsPage } from './pages/player-route-loaders';
import './App.css';

const CareerPage = lazy(() => import('./pages/CareerPage/CareerPage'));

const PlayerListPage = lazy(loadPlayerListPage);
const PlayerTrendsPage = lazy(loadPlayerTrendsPage);
const PlayerDetailPage = lazy(
  () => import('./pages/PlayerDetailPage/PlayerDetailPage'),
);
const BillingPage = lazy(
  () => import('./pages/BillingPage/BillingPage'),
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
  const { pathname, search } = useLocation();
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
                <Suspense fallback={
                  pathname.startsWith('/players') ? <PlayerLoadingComponent /> : <LoadingComponent />
                }>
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
          <Route
            path="stats-tracker"
            element={<Navigate to={{ pathname: '/players-detail', search }} replace />}
          />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="billing/sandbox" element={<BillingPage />} />
          <Route
            path="pro"
            element={
              <ProAccessDialog onClose={() => navigate('/career', { replace: true })} />
            }
          />
          <Route
            path="billing/checkout"
            element={
              import.meta.env.VITE_PADDLE_LIVE_CHECKOUT_ENABLED === 'true'
                ? <BillingPage mode="live" />
                : <Navigate to="/pro" replace />
            }
          />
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
