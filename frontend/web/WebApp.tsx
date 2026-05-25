import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppDispatch,
  RootState,
  loginThunk,
  registerThunk,
  clearError,
  logout,
  fetchTodayPlan,
} from '../src/store';
import { api } from '../src/api/client';

type Tab = 'dashboard' | 'schedule' | 'workouts' | 'progress' | 'profile';
type AuthMode = 'login' | 'register';

export default function WebApp() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, loading, error } = useSelector((s: RootState) => s.auth);
  const { today } = useSelector((s: RootState) => s.schedule);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [apiStatus, setApiStatus] = useState<'checking' | 'ok' | 'error'>('checking');

  useEffect(() => {
    fetch('http://localhost:8080/api/v1/auth/login', { method: 'OPTIONS' })
      .then(() => setApiStatus('ok'))
      .catch(() => setApiStatus('error'));
  }, []);

  useEffect(() => {
    if (user?.is_onboarded) {
      dispatch(fetchTodayPlan());
    }
  }, [user?.is_onboarded, dispatch]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(clearError());
    if (authMode === 'login') {
      dispatch(loginThunk({ email: email.trim(), password }));
    } else {
      dispatch(registerThunk({ email: email.trim(), password, name: name.trim() }));
    }
  };

  if (!user) {
    return (
      <div className="app">
        <div className="status-bar">
          Backend: {apiStatus === 'ok' ? '✓ подключён (localhost:8080)' : apiStatus === 'checking' ? 'проверка...' : '✗ не доступен — запусти backend'}
        </div>
        <div className="header">
          <h1>FitLife</h1>
          <p>{authMode === 'login' ? 'Вход в аккаунт' : 'Регистрация'}</p>
        </div>
        <div className="content">
          <form className="form" onSubmit={handleAuth}>
            {authMode === 'register' && (
              <>
                <label>Имя</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Алексей" />
              </>
            )}
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
            <label>Пароль</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            {error && <div className="error">{error}</div>}
            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'Загрузка...' : authMode === 'login' ? 'Войти' : 'Создать аккаунт'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); dispatch(clearError()); }}
            >
              {authMode === 'login' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!user.is_onboarded) {
    return (
      <div className="app">
        <div className="header">
          <h1>Онбординг</h1>
          <p>Привет, {user.name}! Заверши настройку в мобильном приложении или зарегистрируйся заново с полными данными.</p>
        </div>
        <div className="content">
          <div className="card">
            <p>Для веб-демо можно пропустить онбординг — нажми кнопку ниже (данные сохранятся локально).</p>
            <button
              className="btn"
              onClick={async () => {
                try {
                  await api.completeOnboarding(
                    { weight_kg: 80, height_cm: 175, age_years: 28, goal_type: 'lose_weight', goal_months: 2 },
                    { wake_hour: 7, work_start_hour: 9, work_end_hour: 18, sleep_hour: 23, work_days: [0,1,2,3,4], train_location: 'mixed' },
                  );
                  window.location.reload();
                } catch {
                  alert('Не удалось завершить онбординг. Проверь, что backend запущен.');
                }
              }}
            >
              Быстрый старт (демо)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="status-bar">Backend ✓ · {user.name}</div>

      {tab === 'dashboard' && (
        <>
          <div className="header">
            <h1>Главная</h1>
            <p>Добро пожаловать, {user.name}</p>
          </div>
          <div className="content">
            {(today?.tips ?? ['Всё в норме сегодня!']).map((tip, i) => (
              <div key={i} className="tip">💡 {tip}</div>
            ))}
            <div className="metrics">
              <div className="metric"><div className="metric-label">Вес</div><div className="metric-value">84.2</div></div>
              <div className="metric"><div className="metric-label">Сон</div><div className="metric-value">6.5 ч</div></div>
            </div>
            {today?.workout ? (
              <div className="workout-card" style={{ marginTop: 16 }}>
                <h3>🏋️ {today.workout.name}</h3>
                <p>{today.workout.duration_min} мин · {today.workout.calories_est} ккал</p>
              </div>
            ) : (
              <div className="card" style={{ marginTop: 16 }}>🛋️ Сегодня день отдыха</div>
            )}
          </div>
        </>
      )}

      {tab === 'schedule' && (
        <>
          <div className="header"><h1>График</h1><p>{today?.date ?? 'Сегодня'}</p></div>
          <div className="content">
            {(today?.schedule ?? []).length === 0 ? (
              <div className="card">Расписание загружается с сервера...</div>
            ) : (
              today!.schedule.map((b, i) => (
                <div key={i} className="card">{String(b.hour).padStart(2,'0')}:00 — {b.label}</div>
              ))
            )}
          </div>
        </>
      )}

      {tab === 'workouts' && (
        <>
          <div className="header"><h1>Тренировки</h1></div>
          <div className="content">
            <div className="card">Рекомендованные тренировки — открой вкладку после загрузки плана</div>
          </div>
        </>
      )}

      {tab === 'progress' && (
        <>
          <div className="header"><h1>Прогресс</h1></div>
          <div className="content">
            <div className="card"><h3>−3.0 кг</h3><p>за месяц</p></div>
          </div>
        </>
      )}

      {tab === 'profile' && (
        <>
          <div className="header"><h1>Профиль</h1><p>{user.email}</p></div>
          <div className="content">
            <button className="btn btn-secondary" onClick={() => dispatch(logout())}>Выйти</button>
          </div>
        </>
      )}

      <nav className="tabs">
        {([
          ['dashboard', '⊙', 'Главная'],
          ['schedule', '◷', 'График'],
          ['workouts', '◈', 'Тренировки'],
          ['progress', '◉', 'Прогресс'],
          ['profile', '◎', 'Профиль'],
        ] as const).map(([id, icon, label]) => (
          <button
            key={id}
            className={`tab ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            <span className="tab-icon">{icon}</span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
