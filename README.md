# FitLife — Fitness Tracker App

Персональный фитнес-трекер с учётом режима жизни.  
**Backend:** Go + Gin + PostgreSQL · **Frontend:** React Native (iOS & Android)

---

## Структура проекта

```
fitlife/
├── frontend/
│   ├── ios/                 # Xcode проект
│   ├── android/             # Gradle проект
│   ├── App.tsx
│   └── src/                 # Экраны, API, store
├── backend/
│   ├── cmd/server/main.go          # Точка входа
│   └── internal/
│       ├── handlers/               # HTTP-хендлеры (auth, schedule, workouts...)
│       ├── models/models.go        # Все типы данных
│       ├── services/               # Бизнес-логика (plan, auth, schedule...)
│       ├── repository/             # Работа с БД + миграции
│       └── middleware/auth.go      # JWT middleware
└── frontend/
    └── src/
        ├── api/client.ts           # Axios-клиент, все запросы к API
        ├── store/index.ts          # Redux Toolkit (auth, schedule, weight, progress)
        ├── navigation/             # Stack + BottomTabs навигация
        ├── screens/
        │   ├── auth/               # Login, Register
        │   ├── onboarding/         # 4-шаговый онбординг со слайдерами
        │   └── main/               # Dashboard, Schedule, Workouts, Progress, Profile
        └── theme/index.ts          # Цвета, типографика, отступы
```

---

## Запуск Backend

```bash
cd backend

# 1. Создай .env
cp .env.example .env
# Заполни: DATABASE_URL, JWT_SECRET, PORT

# 2. Запусти PostgreSQL (Docker)
docker run -d \
  --name fitlife-db \
  -e POSTGRES_DB=fitlife \
  -e POSTGRES_USER=fitlife \
  -e POSTGRES_PASSWORD=secret \
  -p 5432:5432 postgres:16

# 3. Запусти сервер
go run ./cmd/server
# → Server running on :8080
```

**.env.example:**
```
DATABASE_URL=postgres://fitlife:secret@localhost:5432/fitlife?sslmode=disable
JWT_SECRET=your-super-secret-key-min-32-chars
PORT=8080
FRONTEND_URL=http://localhost:3000
```

---

## Запуск Frontend (React Native)

```bash
cd frontend
npm install

# Metro (в отдельном терминале)
npm start

# iOS (нужны Xcode и CocoaPods)
cd ios && pod install && cd ..
npm run ios

# Android (нужны Android Studio и эмулятор)
npm run android
```

**API в dev-режиме:**
- iOS Simulator → `http://localhost:8080`
- Android Emulator → `http://10.0.2.2:8080` (настроено автоматически)

Перед запуском убедись, что backend работает (`cd backend && go run ./cmd/server`).

---

## API Endpoints

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/api/v1/auth/register` | Регистрация |
| POST | `/api/v1/auth/login` | Вход |
| POST | `/api/v1/auth/refresh` | Обновить токен |
| POST | `/api/v1/onboarding` | Завершить онбординг |
| GET  | `/api/v1/schedule/today` | Plan на сегодня |
| GET  | `/api/v1/schedule/week` | Plan на неделю |
| PUT  | `/api/v1/schedule/shift` | Перенести тренировку |
| PUT  | `/api/v1/schedule/settings` | Обновить режим дня |
| POST | `/api/v1/weight` | Записать вес |
| GET  | `/api/v1/weight/history` | История веса |
| GET  | `/api/v1/workouts` | Рекомендованные тренировки |
| POST | `/api/v1/workouts/:id/complete` | Отметить выполненной |
| GET  | `/api/v1/progress/month` | Итоги месяца |

---

## Следующие шаги

- [ ] `WorkoutsScreen` — карточки с видео-гидом упражнений
- [ ] `LoginScreen` / `RegisterScreen` — экраны авторизации
- [ ] `ProfileScreen` — редактирование расписания и целей
- [ ] Push-уведомления через Expo Notifications
- [ ] Подключить шагомер через `react-native-health` / `HealthConnect`
- [ ] Загрузка видео-упражнений через CDN
