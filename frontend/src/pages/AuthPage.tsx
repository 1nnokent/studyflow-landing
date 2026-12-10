import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearAuthError, login, register } from '@/features/auth/authSlice';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { Logo } from '@/shared/ui/Logo';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register';
  const dispatch = useAppDispatch();
  const { submitting, error } = useAppSelector((state) => state.auth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [password, setPassword] = useState('');
  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch, mode]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (isRegister)
      await dispatch(register({ name: name.trim(), email: email.trim().toLowerCase(), password }));
    else await dispatch(login({ email: email.trim().toLowerCase(), password }));
  }

  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <Logo />
        <p className="eyebrow">ТВОЙ ПЛАН. ТВОЙ РИТМ.</p>
        <h1>
          Учебные задачи
          <br />
          на своих местах.
        </h1>
        <p>Один аккаунт для предметов, сроков и маленьких шагов к большим целям.</p>
        <ul>
          <li>План сохраняется на сервере</li>
          <li>Твои задачи доступны после входа с другого устройства</li>
          <li>У каждого пользователя своё пространство</li>
        </ul>
      </section>
      <section className="auth-card" aria-labelledby="auth-title">
        <p className="eyebrow">
          {isRegister ? 'НАЧНЁМ С ТВОЕГО ПРОСТРАНСТВА' : 'РАДЫ ВИДЕТЬ ТЕБЯ СНОВА'}
        </p>
        <h2 id="auth-title">{isRegister ? 'Создать аккаунт' : 'Войти в StudyFlow'}</h2>
        <p>
          {isRegister
            ? 'Добавь первый предмет и запиши ближайшее задание.'
            : 'Твои задачи и предметы уже ждут тебя.'}
        </p>
        <form onSubmit={(event) => void handleSubmit(event)}>
          {isRegister && (
            <Field id="auth-name" label="Как тебя зовут" required>
              <input
                id="auth-name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={60}
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={submitting}
              />
            </Field>
          )}
          <Field id="auth-email" label="Email" required error={emailError}>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailError('');
              }}
              onInvalid={(event) => {
                event.preventDefault();
                setEmailError(
                  event.currentTarget.validity.valueMissing
                    ? 'Введите email.'
                    : 'Введите email в формате name@example.com.',
                );
                event.currentTarget.focus();
              }}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'auth-email-error' : undefined}
              disabled={submitting}
            />
          </Field>
          <Field
            id="auth-password"
            label="Пароль"
            required
            hint={isRegister ? 'Не менее 10 символов.' : undefined}
          >
            <input
              id="auth-password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
              minLength={isRegister ? 10 : 1}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={submitting}
            />
          </Field>
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" busy={submitting}>
            {isRegister ? 'Зарегистрироваться' : 'Войти'}
          </Button>
        </form>
        <p className="auth-switch">
          {isRegister ? 'Уже есть аккаунт?' : 'Впервые здесь?'}{' '}
          <Link to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Войти' : 'Создать аккаунт'}
          </Link>
        </p>
        <p className="auth-note">
          Вход сохраняется в этой вкладке. На общем компьютере выходи из аккаунта после работы.
        </p>
      </section>
    </main>
  );
}
