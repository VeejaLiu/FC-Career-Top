import { AuthPolicyLinks } from './GoogleLoginComponent';
import { LocaleConsumer, Space } from '@douyinfe/semi-ui';
import { useState } from 'react';
import { LoginComponent } from './LoginComponent.tsx';
import { RegisterComponent } from './RegisterComponent.tsx';
import { ContactUsComponent } from './ContactUsComponent.tsx';
import { DisplayControls } from '../../components/layout/DisplayControls';
import './LoginPage.css';

const LoginOrRegisterPage = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <LocaleConsumer componentName={'LoginComponent'}>
      {(localeData: any) => (
        <Space className="auth-page" vertical>
          <DisplayControls languageLabel={localeData.language} />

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
