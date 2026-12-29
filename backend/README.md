# backend (platform-api)

NestJS-бэкенд, один на все клиенты из `../clients`.

```bash
yarn install
cp .env.example .env
yarn generate:tracks
yarn build && yarn start:prod
yarn test
```

## Маршруты

- `GET /health`
- `GET /v1/apps/arka/tracks` - каталог мелодий Ärka
- `GET /v1/apps/arka/tracks/:trackId/audio` - WAV-файл мелодии
- `POST /v1/feedback` - отзыв из любого приложения, пересылается в Telegram
- `POST /v1/events` - событие из любого приложения: `{ "type": "app_open", "payload": {} }`, заголовки `x-app-id`, `device-uuid`, опционально `x-platform`, `x-app-version`. Страна определяется по IP (база DB-IP Lite, скачивается при `yarn build`, CC BY 4.0). Хранится в Mongo: `events` и `devices` (первое и последнее появление устройства)
- живые сообщения в Telegram: если у приложения в `APPS` задан `liveEventsLabel` (сейчас Oma Auto), события одного устройства за 30 секунд приходят одним сообщением
- каждый день в 09:00 по Таллину в Telegram уходит сводка за сутки по каждому приложению: новые устройства, активные устройства, открытия, остальные события. Повторная отправка в тот же день блокируется записью в `digest_runs`

События и сводка включаются, только если задан `MONGODB_URI`. Без него бэкенд работает как раньше.
- `GET /v1/apps/voogrid/snapshot?country=EE` - снапшот сети для Voogrid: цены соседей, перетоки, баланс, "розетка". Собирается из Elering и Nord Pool, кэшируется на 5 минут. Если источники недоступны, отдается последний удачный снапшот.

- `GET /v1/apps/virmalised/forecast?lat=59.44&lon=24.75` - шанс увидеть сияние на 7 ночей для точки. Kp и 27-дневный прогноз от NOAA SWPC, облачность от Open-Meteo, темнота (Солнце ниже -12°) считается локально. Ночи 1-3 по прогнозу Kp (`confidence: forecast`), дальше по 27-дневному прогнозу (`outlook`). Космическая погода кэшируется на 15 минут, облака на 30 минут по точке, округлённой до 0.25°.

Мелодии Ärka синтезируются из нот скриптом `scripts/generate-tracks.ts`, это наша собственная музыка (CC0). Ноты и названия лежат в `src/apps/arka/constants/tracks.ts`.

Знак перетоков у Elering: минус - поток в Эстонию (импорт), плюс - экспорт. Тесты Voogrid работают на реальных ответах Elering и Nord Pool от 24.12.2026 в `src/apps/voogrid/__fixtures__/`.

## Пуши (общие для всех приложений)

Модуль `src/push` работает для любого `appId` из реестра, нужен `MONGODB_URI`.

- `PUT /v1/push/subscription` - телефон присылает Expo push token, платформу, язык, часовой пояс и (по желанию) координаты. Одна запись на пару `appId + device-uuid` в коллекции `push_subscriptions`.
- `DELETE /v1/push/subscription` - отписка.
- `PushService` (экспортируется из `PushModule`): `getActiveSubscriptions(appId)` отдаёт подписчиков, `setPushesOnce(appId, messages)` отправляет через Expo Push и не шлёт один и тот же `dedupeKey` одному устройству дважды (`push_deliveries`, уникальный индекс, хранится 30 дней). Токены, которые Expo вернул как `DeviceNotRegistered`, выключаются сами.
- `EXPO_ACCESS_TOKEN` - необязательный, если в аккаунте Expo включена защита пушей токеном.

Чтобы новое приложение слало пуши: клиент вызывает `PUT /v1/push/subscription`, а на бэкенде модуль приложения импортирует `PushModule` и по своему расписанию решает, кому и что отправить. Пример - `src/apps/virmalised/alerts`: раз в 15 минут считает прогноз по точкам подписчиков и шлёт "Aurora tonight" за 3 часа до окна или "It's happening" во время окна, одно сообщение на ночь, на языке подписчика.
