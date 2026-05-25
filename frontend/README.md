# FitLife — React Native

## Требования

- Node.js 18+
- Xcode 15+ (для iOS)
- CocoaPods (`sudo gem install cocoapods`)
- Android Studio + SDK (для Android)

## Установка

```bash
npm install

# iOS — один раз
cd ios && pod install && cd ..
```

## Запуск

```bash
# Терминал 1 — Metro bundler
npm start

# Терминал 2 — платформа
npm run ios      # iOS Simulator
npm run android  # Android Emulator
```

## Структура

```
frontend/
├── App.tsx              # Точка входа (Redux + навигация)
├── index.js
├── ios/                 # Xcode проект
├── android/             # Gradle проект
└── src/
    ├── api/client.ts
    ├── store/
    ├── navigation/
    ├── screens/
    └── theme/
```

## Troubleshooting

**iOS: `pod install` не работает**
- Обнови Ruby: `brew install ruby` и используй `pod install` из нового Ruby

**Android: не подключается к API**
- Эмулятор использует `10.0.2.2` вместо `localhost` — уже настроено в `src/api/client.ts`
- Проверь, что backend запущен на порту 8080

**Metro cache**
```bash
npm start -- --reset-cache
```
