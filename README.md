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
├── web/                  сайты приложений: лендинг, privacy, support, terms (Netlify из git)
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
- Bundle id: `com.firmandsteady.<app>` (виджет - `.ExpoWidgetsTarget`, App Group - `group.com.firmandsteady.<app>`). Короткие `com.<app>.app` у Apple часто уже заняты.
- `README.md` в папке клиента: что это, appId, как запустить.
- `ios/` и `android/` генерируются (`expo run:ios`), руками не правятся и не коммитятся.

## Перед коммитом

```bash
cd backend && yarn test && yarn build
cd clients/<app> && npm run typecheck && npm run lint && npm test
```

## Релиз в App Store

Apple у новых приложений почти всегда просит доп. информацию (Guideline 2.1), если ее не дать сразу. Все ниже готовится до первой отправки, тексты лежат в `docs/<app>-store-listing.md` (образец - `docs/aurora-tonight-store-listing.md`).

**Сайт** `web/<app>/`: `index`, `privacy`, `support`, `terms`. Netlify-сайт создается один раз (Import from Git, base directory `web/<app>`), дальше обновляется пушем в main.

**Карточка** (заполняется через App Store Connect API, ключ в `~/.appstoreconnect/private_keys/`):
- Name и Subtitle до 30 символов, Keywords до 100, Promotional text до 170. Name уникален во всем App Store: если занят, хвост через двоеточие (`Aurora Tonight: Aurora Alerts`), под иконкой остается короткое имя из сборки.
- Переводы на все языки приложения. Эстонского в App Store нет, эстонские слова кладем в английские Keywords.
- Номер версии в App Store Connect должен совпадать с версией сборки (`1.0.0`, а не `1.0`).
- Support URL, Marketing URL, Privacy Policy URL, Copyright `2026 Firm and steady OU`, категории.
- Возрастной рейтинг, Content Rights (сторонние данные вроде NOAA или Elering - "uses third-party content"), цена Free, все страны кроме China mainland.
- App Privacy - только руками в браузере, через API нельзя.

**Для ревью:**
- Скриншоты 6.9" (1320x2868) - симулятор iPhone 17 Pro Max, нажатия через `axe`. 4-5 кадров с настоящими данными.
- Header (3840x1646) - необязательно, но красиво.
- Видео с реального iPhone (Запись экрана): запуск, онбординг, все основные экраны. Прикладывается в App Review Information → Attachment.
- Notes, ответы на все вопросы Apple: назначение и аудитория, как пользоваться (логина нет), внешние сервисы, региональные отличия, регулируемая сфера или чужой контент, покупки.

**Сборка**, если кончились бесплатные облачные сборки EAS: `xcodebuild archive` + `-exportArchive` (method `app-store-connect`) из папки клиента, потом `eas submit --path <ipa>`. `eas build --local` падает на сборке виджета во временной папке. Подпись и push-ключ создаются один раз интерактивным `eas build`, на вопрос про Push Notifications отвечать Yes.

**Пуши** проверяются только на TestFlight-сборке: у сборок из Xcode development-токен, и Expo его отвергает (`BadDeviceToken`).

