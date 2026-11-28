import { useEffect, useState } from 'react';
import App from '../App.tsx';
import { UserApis } from '../service/UserApis.ts';
import { LocaleProvider, Spin } from '@douyinfe/semi-ui';
import LoginOrRegisterPage from '../pages/LoginPage/LoginOrRegisterPage.tsx';
import { LoadErrorComponent } from './Other';

import {
  currentLanguage,
  languages,
  LANGUAGE_LOCAL_STORAGE_KEY,
} from '../common/language.ts';
import { appLocales } from '../locales';

export const Auth = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [language, setLanguage] = useState(currentLanguage);

  const getLoginStatus = async () => {
    setAuthError(false);
    try {
      setIsAuthenticated(await UserApis.verifyToken());
    } catch {
      setAuthError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const syncLanguage = (event: StorageEvent) => {
      if (event.key === LANGUAGE_LOCAL_STORAGE_KEY || event.key === null) {
        setLanguage(currentLanguage());
      }
    };
    window.addEventListener('storage', syncLanguage);
    const sessionChanged = (event: StorageEvent) => {
      if (event.key === 'fct-session-generation') window.location.reload();
    };
    const expired = () => {
      setIsAuthenticated(false);
    };
    window.addEventListener('storage', sessionChanged);
    window.addEventListener('fct-session-expired', expired);

    void getLoginStatus();
    return () => {
      window.removeEventListener('storage', syncLanguage);
      window.removeEventListener('storage', sessionChanged);
      window.removeEventListener('fct-session-expired', expired);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = languages[language].tag;
  }, [language]);

  return (
    <LocaleProvider locale={appLocales[language]}>
      {authError ? (
        <LoadErrorComponent
          onRetry={() => {
            setIsLoading(true);
            void getLoginStatus();
          }}
        />
      ) : isLoading ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
            minHeight: '100dvh',
          }}
        >
          <Spin size="large" />
        </div>
      ) : isAuthenticated ? (
        <App />
      ) : (
        <LoginOrRegisterPage />
      )}
    </LocaleProvider>
  );
};
