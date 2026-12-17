import { useVerification } from './Verification';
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
import type english from '../../locales/en_GB';

type RegisterCopy = (typeof english)['RegisterComponent'];

function registrationError(message: unknown, copy: RegisterCopy): string {
  if (typeof message !== 'string') return copy.registerFailed;
  if (message === 'Email already exists') return copy.emailExists;
  if (message === 'Username or email already exists') return copy.accountExists;
  if (message === 'Too many attempts. Please try again later.') {
    return copy.rateLimited;
  }
  if (
    /^A valid email address is required|^Invalid email address|^Email must be a valid email/i.test(
      message,
    )
  ) {
    return copy.invalidEmail;
  }
  if (message.startsWith('Password must')) return copy.passwordError;
  if (message.startsWith('Invalid username')) return copy.invalidUsername;
  return copy.registerFailed;
}

export const RegisterComponent = ({ setIsLogin }: { setIsLogin: any }) => {
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerPasswordConfirm, setRegisterPasswordConfirm] = useState('');
  const [errorMessage, setErrorMessage] = useState(' ');
  const verification = useVerification('signup');
  const [submitting, setSubmitting] = useState(false);

  async function doRegister(localeData: RegisterCopy) {
    if (submitting || verification.pending) return;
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
      turnstileToken: verification.token,
      confirmPassword: confirmation,
    });
    setSubmitting(false);
    if (response.success) {
      Notification.success({
        position: 'top',
        title: localeData.successTitle,
        content: localeData.registerSuccess,
        duration: 3,
      });
      setIsLogin(true);
    } else {
      verification.reset();
      Notification.error({
        position: 'top',
        title: localeData.errorTitle,
        content: registrationError(response.message, localeData),
        duration: 10,
      });
    }
  }

  return (
    <LocaleConsumer componentName={'RegisterComponent'}>
      {(localeData: RegisterCopy) => (
        <Space vertical className={styles.loginOrRegister}>
          <div className={styles.header}>
            <div className={styles.logo}>
              <img width={100} height={100} src={logo} alt="FC Career Top" />
            </div>
            <div className={styles.titles}>
              <div className={styles.title}>{localeData.title}</div>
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
              {verification.widget}
              <Button
                theme="solid"
                className={styles.button}
                htmlType="submit"
                loading={submitting}
                disabled={submitting || verification.pending}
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
