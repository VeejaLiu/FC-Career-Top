import { GoogleLoginComponent } from './GoogleLoginComponent';
import {
  Button,
  Form,
  LocaleConsumer,
  Notification,
  Space,
  Popover,
} from '@douyinfe/semi-ui';
import { UserApis } from '../../service/UserApis.ts';
import { useState } from 'react';
import styles from './LoginOrRegisterPage.module.scss';
import logo from '../../assets/image/logo.svg';
import { IconHelpCircleStroked } from '@douyinfe/semi-icons';

export const RegisterComponent = ({ setIsLogin }: { setIsLogin: any }) => {
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerPasswordConfirm, setRegisterPasswordConfirm] = useState('');
  const [errorMessage, setErrorMessage] = useState(' ');
  const [submitting, setSubmitting] = useState(false);

  async function doRegister(localeData: any) {
    if (submitting) return;
    const element = document.getElementById(
      'sign-up-form',
    ) as HTMLFormElement | null;
    const fields = element ? new FormData(element) : null;
    const email = String(fields?.get('email') ?? registerEmail).trim();
    const password = String(fields?.get('new-password') ?? registerPassword);
    const confirmation = String(
      fields?.get('confirm-password') ?? registerPasswordConfirm,
    );
    // Check if email is valid
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setErrorMessage(localeData.invalidEmail);
      return;
    }

    // Check if password and confirm password match
    if (password !== confirmation) {
      setErrorMessage(localeData.passwordMismatch);
      return;
    }

    // Check if password meets criteria
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const lengthValid =
      password.length >= 6 && new TextEncoder().encode(password).length <= 72;
    const criteriaMet =
      [hasUpperCase, hasLowerCase, hasNumber, hasSpecialChar].filter(Boolean)
        .length >= 3;
    if (!lengthValid || !criteriaMet) {
      setErrorMessage(localeData.passwordError);
      return;
    }

    setSubmitting(true);
    const response = await UserApis.registerUser({
      email,
      password,
      confirmPassword: confirmation,
    });
    setSubmitting(false);
    if (response.success) {
      Notification.success({
        position: 'top',
        title: 'Welcome!!!',
        content: localeData.registerSuccess,
        duration: 3,
      });
      // 3 seconds later, redirect to login page
      await new Promise((resolve) => setTimeout(resolve, 3000));
      setIsLogin(true);
    } else {
      Notification.error({
        position: 'top',
        title: 'Error',
        content: response.message,
        duration: 10,
      });
    }
  }

  return (
    <LocaleConsumer componentName={'RegisterComponent'}>
      {(localeData: any, localeCode: string, dateFnsLocale: any) => (
        <Space vertical className={styles.loginOrRegister}>
          <div className={styles.header}>
            <div className={styles.logo}>
              <img width={100} height={100} src={logo} alt={'FCT logo'} />
            </div>
            <div className={styles.titles}>
              <div className={styles.title}>{localeData.title}</div>
              <div className={styles.subtitle}>{localeData.text}</div>
            </div>
          </div>
          <div className={styles.form}>
            <Form
              id="sign-up-form"
              method="post"
              noValidate
              className={styles.inputs}
              onSubmit={() => doRegister(localeData)}
            >
              <Form.Input
                label={
                  <div className={'flex items-center'}>
                    <span className={'mr-1'}>{localeData.email}</span>
                    <Popover
                      trigger="click"
                      content={
                        <p className="auth-help-content">
                          {localeData.emailTooltip}
                        </p>
                      }
                    >
                      <Button
                        htmlType="button"
                        theme="borderless"
                        type="tertiary"
                        aria-label={localeData.emailTooltip}
                        icon={<IconHelpCircleStroked />}
                      />
                    </Popover>
                  </div>
                }
                field="email"
                aria-label={localeData.email}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={localeData.emailPlaceholder}
                fieldStyle={{ alignSelf: 'stretch', padding: 0 }}
                onChange={(e) => setRegisterEmail(e)}
                onBlur={() => {
                  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                  if (!emailPattern.test(registerEmail.trim())) {
                    setErrorMessage(localeData.invalidEmail);
                  } else {
                    setErrorMessage(' ');
                  }
                }}
              />

              <Form.Input
                mode={'password'}
                label={
                  <div className={'flex items-center'}>
                    <span className={'mr-1'}>{localeData.password}</span>
                    <Popover
                      trigger="click"
                      content={
                        <p className="auth-help-content">
                          {localeData.passwordTooltip}
                        </p>
                      }
                    >
                      <Button
                        htmlType="button"
                        theme="borderless"
                        type="tertiary"
                        aria-label={localeData.passwordTooltip}
                        icon={<IconHelpCircleStroked />}
                      />
                    </Popover>
                  </div>
                }
                field="password"
                aria-label={localeData.password}
                name="new-password"
                autoComplete="new-password"
                placeholder={localeData.passwordPlaceholder}
                fieldStyle={{ alignSelf: 'stretch', padding: 0 }}
                onChange={(e) => setRegisterPassword(e)}
                // 失去焦点时，校验密码是否符合规则
                onBlur={() => {
                  const hasUpperCase = /[A-Z]/.test(registerPassword);
                  const hasLowerCase = /[a-z]/.test(registerPassword);
                  const hasNumber = /\d/.test(registerPassword);
                  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(
                    registerPassword,
                  );
                  const lengthValid = registerPassword.length >= 6;

                  const criteriaMet =
                    [
                      hasUpperCase,
                      hasLowerCase,
                      hasNumber,
                      hasSpecialChar,
                    ].filter(Boolean).length >= 3;

                  if (!lengthValid || !criteriaMet) {
                    setErrorMessage(localeData.passwordError);
                  } else {
                    setErrorMessage(' ');
                  }
                }}
              />
              <Form.Input
                mode={'password'}
                label={{ text: localeData.confirmPassword }}
                field="password-confirm"
                name="confirm-password"
                autoComplete="new-password"
                placeholder={localeData.confirmPasswordPlaceholder}
                fieldStyle={{ alignSelf: 'stretch', padding: 0 }}
                onChange={(e) => setRegisterPasswordConfirm(e)}
                onBlur={() => {
                  if (registerPassword !== registerPasswordConfirm) {
                    setErrorMessage(localeData.passwordMismatch);
                  } else {
                    setErrorMessage(' ');
                  }
                }}
              />
              <div className={styles.errorMessage} role="alert">
                <p>{errorMessage}</p>
              </div>
              <Button
                theme="solid"
                className={styles.button}
                htmlType="submit"
                loading={submitting}
                disabled={submitting}
              >
                {localeData.register}
              </Button>
            </Form>
            <GoogleLoginComponent />
            <Button
              theme={'outline'}
              className={styles.button}
              onClick={() => {
                setIsLogin(true);
              }}
            >
              {localeData.loginPrompt}
            </Button>
          </div>
        </Space>
      )}
    </LocaleConsumer>
  );
};
