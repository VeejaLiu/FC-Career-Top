import { AuthPolicyLinks } from './GoogleLoginComponent';
import { LocaleConsumer, Select, Space } from '@douyinfe/semi-ui';
import { useState } from 'react';
import { LoginComponent } from './LoginComponent.tsx';
import { RegisterComponent } from './RegisterComponent.tsx';
import { ContactUsComponent } from './ContactUsComponent.tsx';
import {
  LANGUAGE_LOCAL_STORAGE_KEY,
  currentLanguage,
} from '../../common/language.ts';
import { languageOptions } from '../../common/language-options';
import './LoginPage.css';

const LoginOrRegisterPage = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <LocaleConsumer componentName={'LoginComponent'}>
      {(localeData: any) => (
        <Space className="auth-page" vertical>
          <Select
            className="auth-language-select mt-1"
            maxHeight={320}
            aria-label={localeData.language}
            placeholder=""
            value={currentLanguage()}
            onChange={(value) => {
              if (typeof value === 'string') {
                localStorage.setItem(LANGUAGE_LOCAL_STORAGE_KEY, value);
                window.location.reload();
              }
            }}
          >
            {languageOptions.map((option) => (
              <Select.Option key={option.key} value={option.key}>
                <span className="app-language-label" lang={option.tag}>
                  <img src={option.icon} alt="" />
                  <span>{option.label}</span>
                </span>
              </Select.Option>
            ))}
          </Select>

          {isLogin ? (
            <LoginComponent setIsLogin={setIsLogin} />
          ) : (
            <RegisterComponent setIsLogin={setIsLogin} />
          )}
          <AuthPolicyLinks />
          <ContactUsComponent emailLabel={localeData.usernameEmail} />
          <div className="auth-tutorial-link">
            <a
              href="https://www.youtube.com/watch?v=MELZu08Gzfw&t=402s"
              target="_blank"
              rel="noreferrer"
            >
              {localeData.VideoTutorial}
            </a>
          </div>
        </Space>
      )}
    </LocaleConsumer>
  );
};

export default LoginOrRegisterPage;
