# План: платформа для маленьких приложений + первое приложение Gridvoog

Документ - стартовое задание для Claude Code. Читай целиком, потом начинай с раздела "Этапы" по порядку. Не переходи к следующему этапу, пока не выполнена проверка текущего.

## 0. Название и бренд

Приложение называется **Gridvoog**: "grid" (электросеть) + эстонское "voog" (поток). Одно приложение на все страны: при первом запуске выбирается страна, а в App Store и Google Play название и подзаголовок локализуются ("Gridvoog – elekter Eestis", "Gridvoog – elektrība Latvijā", "Gridvoog – elektra Lietuvoje", "Gridvoog – sähkö Suomessa"). Поэтому в данных и API страна - параметр, а не константа: Эстония - первая, но не единственная (`country=EE` в запросах снапшота, по умолчанию EE).

Отвергнутые имена и почему: `research.md` в этой папке. Иконка: `brand/icon-dark.svg`, `brand/icon-light.svg` (1024×1024): два сцепленных кольца, синее - соседи, оранжевое - выбранная страна; в словесном знаке кольца стоят на месте "oo". appId в бэкенде: `gridvoog`.

## 1. Что строим и зачем

Автор делает несколько маленьких мобильных приложений. Чтобы не поднимать бэкенд под каждое, нужен **один общий бэкенд (platform-api)**, который обслуживает все приложения: регистрирует устройства, шлет пуши, собирает и отдает данные, держит секреты. Вокруг него лежат папки мобильных приложений.

Модель: platform-api - это общая "редакция и почта" для всех приложений. Каждое приложение - отдельный "читатель": спрашивает готовые данные по своему `appId` и получает пуши. Общие вещи (устройства, пуши, планировщик, кэш) написаны один раз, специфика приложения - отдельный модуль внутри бэкенда.

Первое приложение - **Gridvoog**: электричество Эстонии на фоне соседей. Показывает:
- спотовую цену Эстонии против Финляндии, Латвии, Литвы, Польши, Швеции (главная цифра: "+59% к Финляндии");
- потоки: сколько Эстония потребляет, производит, импортирует из Финляндии, экспортирует в Латвию;
- "что в розетке": своя генерация / своя ВИЭ / импорт;
- виджеты iOS (домашний экран и экран блокировки), позже Android;
- пуши при аномалиях ("сегодня в 18:00 почти вдвое дороже финнов").

Макеты экранов и виджетов (дизайн-источник правды): https://claude.ai/artifact/UNex5eFywKbA7mun2nkMoK

## 2. Структура репозитория

Один git-репозиторий, папки рядом. **Без yarn workspaces**: у каждой папки свой `package.json`, команды запускаются из конкретной папки (как в `~/Desktop/work2/server-service-translations`, где рядом лежат `api`, `client`, `web`).

```
indie-platform/
├── backend/             NestJS, деплой в Railway, один на все приложения
├── clients/
│   └── gridvoog/            Expo (React Native), iOS + Android
└── docs/
    └── gridvoog-design.md   ссылка на макеты + дизайн-токены
```

Новое приложение = новая папка в `clients/` + новый модуль в `backend/src/apps/<appId>/` + запись в реестре приложений.

## 3. Эталонный стек (скопировать из существующего проекта)

Референс: `~/Desktop/work2/server-service-translations`. Перед началом изучи `api/` и `client/` там и повтори стек, структуру и конвенции:

- **platform-api**: NestJS 11, Mongoose 9, `@nestjs/config` + валидация env через Joi (`api/src/config/env.validation.ts`), `@nestjs/schedule`, `@nestjs/terminus` (health), `@nestjs/throttler`, `nestjs-pino` + `pino-loki`, `prom-client` (metrics), axios / `@nestjs/axios`, class-validator / class-transformer. Docker-образ как в `api/Dockerfile` (node 24 alpine, multi-stage). Полезно посмотреть `api/src/common/middleware/host-scope.middleware.ts`, `api/src/devices/`, `api/src/health/`, `api/src/metrics/`, `api/src/mongo/`.
- **clients/gridvoog**: Expo SDK 58, React Native 0.88, React 19, `@react-navigation/bottom-tabs` + `native-stack`, `@tanstack/react-query`, axios, `react-native-svg` (все графики рисуем руками на SVG, без тяжелых chart-библиотек), `react-native-reanimated`, `expo-localization` + i18n, `posthog-react-native`, `expo-updates`, EAS build/submit (`eas.json` как в `client/`), Maestro для e2e.

Конвенции кода (из глобального CLAUDE.md автора, соблюдать строго):
- функциональный стиль (map/filter/reduce), без мутаций без необходимости, без `as`, без комментариев в коде, без магических строк и чисел (константы), полные имена переменных без сокращений, без `result`/`results`;
- методы с префиксами `get`/`set`, атомарные `findOneAndUpdate` + `upsert`, уникальные составные индексы с `partialFilterExpression` для nullable-полей;
- тесты на Vitest рядом с кодом (`*.spec.ts`), запуск `TZ=UTC vitest run --passWithNoTests`;
- всегда `{ }` в if, `.at()` вместо доступа по вычисляемому индексу;
- logger только через DI; ошибки через коды в `constants/error-codes.ts`;
- коммиты только с подтверждения автора, на английском, коротко.

## 4. platform-api: архитектура

### 4.1 Мультиарендность (один бэкенд - много приложений)

- Каждый запрос от приложения несет заголовки `x-app-id` (например `gridvoog`) и `device-uuid`.
- Middleware/guard проверяет, что `appId` есть в реестре приложений, и кладет его в request context. Неизвестный `appId` - 403.
- Маршруты общих модулей: `/v1/devices`, `/v1/push/...` (appId берется из заголовка). Маршруты конкретного приложения: `/v1/clients/gridvoog/...`.
- Все документы в Mongo, относящиеся к приложению, имеют поле `appId`; индексы составные с `appId` первым.

### 4.2 Модули

```
backend/src/
├── config/            env + Joi-валидация, секреты приложений
├── apps-registry/     реестр приложений: appId, bundle ids, включенные фичи
├── devices/           регистрация устройства + push-токена
├── push/              отправка пушей (Expo Push Service), дедупликация
├── scheduler/         обертка над @nestjs/schedule с распределенным локом
├── snapshots/         хранилище готовых JSON-снапшотов приложений (appId + key)
├── health/            terminus
├── metrics/           prom-client
├── common/            guards (appId), filters, middleware
└── apps/
    └── gridvoog/          всё специфичное для Gridvoog (см. раздел 5)
```

**apps-registry.** На старте достаточно константы в коде (`APPS = { gridvoog: { iosBundleId, androidPackage, features: ['push', 'snapshots'] } }`). Коллекция в Mongo не нужна, пока приложений мало.

**devices.** Коллекция `devices`: `appId`, `deviceUuid`, `platform`, `pushToken` (nullable), `locale`, `appVersion`, `created_at`/`updated_at`. Уникальный индекс `{ appId: 1, deviceUuid: 1 }`. Эндпоинт `PUT /v1/devices/me` делает upsert через `findOneAndUpdate`.

**push.** Используем Expo Push Service (`https://exp.host/--/api/v2/push/send`): одна отправка работает и для iOS, и для Android, не нужно держать APNs/FCM-ключи каждого приложения у себя. Если в Expo-аккаунте включен enhanced security, то нужен access token: env `EXPO_ACCESS_TOKEN`. Сервис `PushService.sendToApp(appId, message, filter)`:
- шлет батчами по 100;
- обрабатывает receipts, токены с `DeviceNotRegistered` обнуляет.

Дедупликация: коллекция `push_events` с уникальным индексом `{ appId, dedupeKey }`. Сначала атомарный insert, отправка только если вставка прошла. Так в одной ситуации один пуш, даже при нескольких инстансах.

**scheduler.** Cron-задачи приложений регистрируются через `@nestjs/schedule`. Railway может запустить несколько инстансов, поэтому каждый запуск берет лок: документ в коллекции `locks` с `expiresAt`, захват через `findOneAndUpdate` с условием "лок свободен или истек".

**snapshots.** Коллекция `snapshots`: `appId`, `key`, `payload`, `generatedAt`. Уникальный индекс `{ appId, key }`. Приложение читает снапшот одним GET. Ответ кэшируется HTTP-заголовками (`Cache-Control: public, max-age=60`), чтобы тысячи виджетов не били в Mongo.

### 4.3 Деплой

- Railway: один сервис из `backend/Dockerfile`, Mongo (Railway Mongo или Atlas), переменные окружения в Railway.
- Health-check путь `/health`.
- Env (валидировать Joi): `MONGODB_URI`, `PORT`, `EXPO_ACCESS_TOKEN` (опционально), `ENTSOE_TOKEN` (опционально, появится позже), `LOKI_*` (если используем), `NORDPOOL_ENABLED` (фича-флаг).

## 5. Модуль gridvoog в бэкенде (`backend/src/apps/gridvoog/`)

### 5.1 Источники данных (проверены реальными запросами 24.12.2026)

**Elering** (оператор сети Эстонии): без токена, открытый, OpenAPI: `https://dashboard.elering.ee/v3/api-docs`.
- Цены day-ahead, шаг 15 минут, зоны `ee`, `fi`, `lv`, `lt`, €/MWh:
  `GET https://dashboard.elering.ee/api/nps/price?start=<ISO>&end=<ISO>`
  Ответ: `{"success":true,"data":{"ee":[{"timestamp":1798063200,"price":104.28},...],"fi":[...],"lv":[...],"lt":[...]}}`. `timestamp` в unix-секундах UTC.
- Система, последняя точка:
  `GET https://dashboard.elering.ee/api/system/latest`
  Ответ: `{"timestamp":1798105500,"production":556.76,"consumption":963.0,"system_balance":-406.26,"production_renewable":81.82,"solar_energy_production":null,...}` (МВт).
- Система за период с планом: `GET /api/system/with-plan?start=&end=` (поля `real` и `plan`, в плане есть `solar_energy_forecast`).
- Перетоки, последняя точка:
  `GET https://dashboard.elering.ee/api/transmission/cross-border/latest`
  Ответ: `{"timestamp":1798106100,"finland":-711.93,"latvia":310.73,"estlink_1":-78.62,"estlink_2":-633.31,"russia_narva":null,"russia_pihkva":null}`.
  **Знак: минус - поток в Эстонию (импорт), плюс - из Эстонии (экспорт).** Проверка: finland + latvia ≈ system_balance (-401 ≈ -406).
- Перетоки почасовые: `GET /api/transmission/cross-border/hourly?start=&end=`.
- В браузере Elering не работает (нет CORS-заголовков), но с сервера проблем нет.

**Nord Pool** (цены соседей, которых нет у Elering: PL, SE3, SE4): публичный API их сайта, без токена.
- `GET https://dataportal-api.nordpoolgroup.com/api/DayAheadPrices?date=2026-12-24&market=DayAhead&deliveryArea=EE,FI,LV,LT,PL,SE3,SE4&currency=EUR`
  Ответ: `deliveryDateCET`, `multiAreaEntries[]` (`deliveryStart`, `deliveryEnd`, `entryPerArea{...}`), `areaAverages[]`. Цены на завтра появляются около 13:00 CET.
- Риск: это не официальный API, условия использования для коммерческого продукта не проверены. Держать за фича-флагом `NORDPOOL_ENABLED` и не ломать снапшот, если источник упал.

**ENTSO-E Transparency Platform**: нужен токен, запрошен, ждем. Даст выработку по типам (ветер, солнце, биомасса, сланец) и все зоны Европы из одного официального источника. Env `ENTSOE_TOKEN`. Коллектор написать позже, интерфейс заложить сразу.

**Energy-Charts (Fraunhofer)**: бесплатный запасной вариант, 24.12 отвечал 503. Не использовать в MVP.

### 5.2 Конвейер

1. `ElectricityCollector` раз в 15 минут (cron с локом) забирает Elering (цены сегодня+завтра, system latest, cross-border latest, cross-border hourly за 24 ч) и, если включен, Nord Pool.
2. `SnapshotBuilder` - чистая функция без IO (легко тестировать): сырые данные → `GridvoogSnapshot`.
3. Снапшот сохраняется в `snapshots` (`appId: 'gridvoog'`, `key: 'current'`), плюс дневная копия `key: 'day:YYYY-MM-DD'` для истории.
4. `AnomalyDetector` - чистая функция: снапшот → список алертов. `PushService` шлет с dedupeKey.

### 5.3 Контракт снапшота

`GET /v1/clients/gridvoog/snapshot` (заголовки `x-app-id: gridvoog`, `device-uuid`):

```json
{
  "generatedAt": "2026-12-24T10:55:00Z",
  "dayAhead": {
    "date": "2026-12-24",
    "unit": "EUR_MWH",
    "averages": { "EE": 109.94, "FI": 69.28, "LV": 109.94, "LT": 109.94, "PL": 101.14, "SE3": 75.29, "SE4": 84.89 },
    "hourly": { "EE": [86.0, 104.0, "...24 значения"], "FI": [66.0, 43.0, "..."] },
    "estoniaVsFinlandPercent": 59,
    "maxGap": { "hourLocal": "18:00", "EE": 142.0, "FI": 77.0, "ratio": 1.84 }
  },
  "tomorrowAvailable": false,
  "system": {
    "timestamp": "2026-12-24T10:55:00Z",
    "consumptionMw": 963,
    "productionMw": 557,
    "renewableMw": 82,
    "netImportMw": 406
  },
  "flows": {
    "timestamp": "2026-12-24T10:55:00Z",
    "borders": [
      { "country": "FI", "mw": 712, "direction": "import", "links": [{ "name": "Estlink 1", "mw": 79 }, { "name": "Estlink 2", "mw": 633 }] },
      { "country": "LV", "mw": 311, "direction": "export" }
    ]
  },
  "socket": { "ownPercent": 49, "ownRenewablePercent": 9, "importPercent": 42 },
  "last24h": { "averageImportPercent": 37 },
  "sources": ["Elering", "Nord Pool"]
}
```

Правила расчета:
- проценты целые, сумма `socket` ровно 100 (остаток добавлять к самой большой доле);
- `importPercent` = net import / consumption;
- часы - в Europe/Tallinn;
- выводить ¢/кВт·ч на клиенте: €/MWh / 10.

### 5.4 Аномалии (первая версия правил, вынести пороги в константы)

- После публикации day-ahead на завтра (~13:00 CET): если max ratio EE/FI за час ≥ 1.8, пуш "Завтра в HH:00 Эстония в X раз дороже Финляндии". dedupeKey `price-gap:<date>`.
- Импорт > 60% потребления дольше часа. dedupeKey `import-high:<date>`.
- Отключение Estlink: `estlink_1` или `estlink_2` = 0 / null при ненулевом обычно. dedupeKey `estlink-down:<link>:<date>`.
- Не больше 1 пуша на устройство в сутки на старте.

### 5.5 Тесты (Vitest)

- Фикстуры: реальные ответы Elering и Nord Pool, сохраненные в `src/clients/gridvoog/__fixtures__/`. Первым шагом этапа 2 скачай их curl'ом.
- `SnapshotBuilder` и `AnomalyDetector` покрыть тестами на фикстурах:
  - знак перетоков;
  - сумма процентов = 100;
  - переход времени CET → Tallinn;
  - отсутствие Nord Pool;
  - пустой `solar_energy_production`.

## 6. clients/gridvoog: мобильное приложение

### 6.1 Да, один код на iOS и Android

React Native (Expo) дает один код экранов для iOS и Android. Отдельно по платформам делаются только виджеты: это нативные расширения ОС, обычные React Native экраны их не рисуют.

### 6.2 Экраны (по макетам)

Нижние табы:
1. **Сегодня**: hero "+59%" + две полоски EE/FI; столбики соседей (EE оранжевый, FI синий, остальные серые); график по часам EE против FI с закрашенным разрывом и выбором часа касанием.
2. **Потоки**: диаграмма Санки "Пришло → Эстония → Ушло": слева своя выработка (флаг EE) и импорт по странам (флаг страны), справа "нужно" (потребление) и экспорт по странам; ширина ленты пропорциональна МВт; считается из данных, а не рисуется руками (одна функция `buildSankey(inflows, outflows)` → пути SVG). Под ней строка "712 импорт − 311 дальше = 401 остается". Ниже "розетка": стилизованная европейская розетка, обод которой является кольцевой диаграммой своя / своя ВИЭ / импорт, с флагами в легенде.
3. **Виджеты**: переключатель Малый / Средний / Большой / Блокировка с превью и пошаговой инструкцией установки (для экрана блокировки шаги другие).

Данные: один запрос снапшота через react-query (`staleTime` 60 c, обновление при возврате в приложение).

### 6.3 Дизайн-токены (из макетов)

- Фон `#F3F2EE`, карточки `#FFFFFF`, радиус карточек 28.
- Текст `#141414`, вторичный `#6B6964`, линии `#E6E4DE`.
- Эстония `#E8590C`, Финляндия `#2563EB`, ВИЭ `#1E9467`, своя не-ВИЭ `#8A8780`, прочие страны `#CFCCC4`.
- Темная тема: фон виджета `#1C1C1E`, Эстония `#F26B2A`, Финляндия `#4F82F7`, ВИЭ `#2BAE7A`. Палитра проверена на различимость при дальтонизме.
- Шрифты: Unbounded (крупные цифры, заголовки), Golos Text (все остальное). Оба поддерживают кириллицу, подключить через `expo-font`.
- Флаги EE, FI, LV рисовать маленькими SVG 18×12.

### 6.4 Пуши

`expo-notifications`: получить Expo push token, отправить в `PUT /v1/devices/me`. Разрешение спрашивать не на старте, а после первого "вау" (например на экране "Сегодня" через 2-3 визита).

### 6.5 Виджеты - сначала технический спайк

- iOS: пакет `expo-widgets` (Expo SDK 58: `createWidget`, `updateSnapshot`, `updateTimeline`, конфиг-плагин с `supportedFamilies`). Виджеты пишутся на компонентах Expo UI.
- Нужные семейства: `systemSmall`, `systemMedium`, `systemLarge`, `accessoryCircular`, `accessoryRectangular`, `accessoryInline`.
- Перед версткой проверить:
  1. какие семейства реально поддерживает установленная версия, включая accessory для экрана блокировки;
  2. как виджет обновляется, когда приложение закрыто. Варианты: таймлайн на сутки вперед из почасовых цен (цены известны заранее, это главный козырь); фоновая задача (`expo-background-task`); push-обновление виджета;
  3. поддержку Android в `expo-widgets` для этой версии SDK. Если ее нет, взять `react-native-android-widget` или нативный Glance.
- Мультитаргет-сборка: у виджета свой bundle id, нужны credentials для каждого таргета в EAS.

## 7. Этапы (каждый заканчивается проверкой)

0. **Каркас репозитория**: `indie-platform/` с папками, `.gitignore`, README с картой папок. Проверка: дерево совпадает с разделом 2.
1. **platform-api core**: config + Joi, health, metrics, logger, Mongo, guard `x-app-id`, apps-registry, devices (upsert), snapshots, scheduler с локом. Проверка: тесты Vitest зеленые; `curl /health` = ok; `PUT /v1/devices/me` с неизвестным appId дает 403, с `gridvoog` создает и обновляет одну запись (повторный вызов не плодит дубли).
2. **Модуль gridvoog**: фикстуры → `SnapshotBuilder` → коллектор → `GET /v1/clients/gridvoog/snapshot`. Проверка: тесты на фикстурах; живой снапшот совпадает с цифрами на https://dashboard.elering.ee в тот же момент (потребление, импорт, цены EE/FI).
3. **Пуши**: push-модуль + `AnomalyDetector` + dedupe. Проверка: тестовый пуш на реальное устройство; повторный запуск cron не шлет дубль.
4. **Приложение gridvoog**: Expo-проект по стеку из раздела 3, три таба по макетам на живом снапшоте. Проверка: iOS-симулятор и Android-эмулятор, скриншоты сверить с макетами; Maestro smoke-flow на переключение табов.
5. **Виджеты iOS**: спайк (раздел 6.5), потом все семейства. Проверка: виджеты на устройстве показывают свежие данные при закрытом приложении в течение суток.
6. **Виджеты Android**.
7. **Деплой**: Railway + EAS build. Проверка: приложение на TestFlight ходит в прод-бэкенд.
8. **ENTSO-E** (когда придет токен): коллектор выработки по типам, разбивка "розетки" на ветер / солнце / биомассу / сланец.

## 8. Открытые вопросы к автору (не решать самому)

- Название репозитория и аккаунт GitHub.
- Mongo: Railway или Atlas.
- Языки интерфейса: русский, эстонский, английский - все сразу или сначала один?
- Монетизация (подписка через `expo-iap` как в sonastik) - не в MVP.
- Условия Nord Pool для коммерческого использования и ответ ENTSO-E про коммерческое использование данных.
