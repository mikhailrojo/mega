# megabackend

Один общий бэкенд и много тонких клиентов. Бэкенд хранит данные, файлы и секреты, клиенты только показывают и спрашивают по своему `appId`.

```
megabackend/
├── backend/              NestJS, один на все приложения (порт 3100)
├── clients/
│   ├── arka/             Ärka: будильник с мелодиями (Expo, iOS 26+, AlarmKit)
│   ├── voogrid/          Voogrid: электричество Эстонии на фоне соседей
│   ├── speed-alert/      предупреждение о превышении скорости, пока без бэкенда
│   └── aurora-tonight/   Aurora Tonight: шанс увидеть северное сияние над тобой
├── web/                  сайты и лендинги (пока пусто)
└── docs/                 планы, исследования, бренд
```

У каждой папки свой `package.json`, workspaces нет: команды запускаются из нужной папки. Бэкенд на Yarn 4 (`nodeLinker: node-modules`), клиенты на npm.

## Как клиент говорит с бэкендом

Каждый запрос несет заголовки `x-app-id` и `device-uuid`. Неизвестный `appId` получает 403, запрос без `device-uuid` получает 400. Маршруты приложения живут под `/v1/apps/<appId>/...` и доступны только с тем же `x-app-id`.

## Новое приложение

1. `clients/<appId>/` - Expo-приложение по стандарту ниже.
2. `backend/src/apps/<appId>/` - модуль приложения, подключить в `backend/src/app.module.ts`.
3. Запись в `backend/src/apps-registry/apps-registry.constants.ts`.

## Стандарт клиента

- Expo SDK 58, React Native 0.88, TypeScript, npm.
- Одинаковые скрипты: `npm start`, `npm run ios`, `npm run android`, `npm run lint`, `npm run typecheck`, `npm test` (Vitest, `TZ=UTC`).
- `.env.example` с `EXPO_PUBLIC_API_URL=http://localhost:3100`, локально копируется в `.env.local`.
- Общий eslint-конфиг (`eslint-config-expo/flat`), `tsconfig` от `expo/tsconfig.base` со `strict`.
- Bundle id: `com.<app>.app` для новых приложений.
- `README.md` в папке клиента: что это, appId, как запустить.
- `ios/` и `android/` генерируются (`expo run:ios`), руками не правятся и не коммитятся.

## Перед коммитом

```bash
cd backend && yarn test && yarn build
cd clients/<app> && npm run typecheck && npm run lint && npm test
```
