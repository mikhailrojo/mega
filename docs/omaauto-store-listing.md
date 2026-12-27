# Oma Auto - карточка в App Store и Google Play

Ссылки:
- Политика конфиденциальности: https://omaauto.netlify.app/privacy
- Поддержка (Support URL): https://omaauto.netlify.app/support
- Сайт (Marketing URL): https://omaauto.netlify.app
- Условия: https://omaauto.netlify.app/terms (в App Store - Apple Standard EULA, ссылка на наши в конце описания)

Общее:
- Bundle ID / package: com.firmandsteady.omaauto, Apple ID: 6852686028, Play app id: 4973948378574228683
- Категория: Business (вторая в App Store - Productivity)
- Цена: бесплатно, все страны кроме China mainland
- Возраст: 4+ / Play: Everyone, IARC 3+ (во всех вопросах "нет"; местоположение другим пользователям не показывается)
- Целевая аудитория в Play: 18+
- Copyright: 2026 Firm and steady OU
- Шифрование: только HTTPS, `ITSAppUsesNonExemptEncryption = false` уже в сборке
- Контакт: misha.stepanov@icloud.com

## Что приложение отправляет наружу (основа для приватности)

- Поездки, геопозиция, маршруты, одометр, машина, фирма, история правок - только SQLite на телефоне.
- Поиск фирмы: введённый текст + случайный device-uuid идут на наш бэкенд (Railway), тот спрашивает e-Äriregister и ничего не хранит.
- Названия мест: `reverseGeocodeAsync` - системный геокодер (Apple / Google).
- Карта поездки: Apple Maps (на Android карта сейчас не нарисуется - `AppleMaps.View`).
- Уведомления локальные, пушей нет. Аналитики и рекламы нет.

## App Store → App Privacy

Data Not Collected. Поисковый запрос фирмы и device-uuid не хранятся и не связываются с человеком, Apple такое не считает сбором (данные не хранятся дольше запроса).

## Google Play → Data safety (заполнено 27.12.2026)

- Collects: App activity → In-app search history; Device or other IDs. Оба: collected, not shared, processed ephemerally, optional, App functionality.
- Encrypted in transit: Yes. Аккаунтов нет, вход сторонними аккаунтами - нет.
- Удаление: "No, but user data is automatically deleted within 90 days" (на сервере не хранится вообще).
- В карточке показывается: No data collected, No data shared.

## English (U.S.) - primary

**Name (30):** Oma Auto: Mileage Log
**Subtitle (30):** Trip log that keeps itself
**Play short description (80):** Car trips recorded on their own. A ready Estonian mileage log every month.
**Promotional text (170):** Get your 0.50 €/km back tax-free. Oma Auto records your car trips, you swipe work or personal, and at the end of the month the trip log for your company is ready.
**Keywords (100):** sõidupäevik,mileage,trip log,km,odometer,car,business,tax,compensation,emta,oü,kilometrikorvaus
**Description:**
Oma Auto keeps the trip log for your personal car, so your company can pay you up to 0.50 € per km tax-free.

- Trips on their own: start driving and Oma Auto notices the trip, measures the distance and finds where you started and stopped.
- Work or personal with a swipe: right for work, left for personal. Or answer right in the notification after the trip.
- Manual work trips: start a trip by hand, confirm the odometer, correct it at the end to match the dashboard.
- Odometer always in order: every trip, work or personal, moves the odometer on.
- Ready log: a monthly PDF in Estonian with the driver, car, dates, purpose and odometer at the start and end of every trip, plus the total and the amount to pay. Share it or send it to your accountant.
- Honest history: change any trip later - every change is kept in an edit history, in case of a tax audit.
- Find your company in the Estonian Business Register by name.

Your trips stay on your phone. No account, no ads. Available in English, Estonian and Russian.

Oma Auto helps you keep the log; it is not tax advice.

Terms of Use: https://omaauto.netlify.app/terms

**What's New:** First release.

## Eesti keel (Google Play; в App Store эстонского нет)

**Name (30):** Oma Auto: sõidupäevik
**Short description (80):** Sõidud salvestuvad ise. Iga kuu valmis sõidupäevik PDF-ina.
**Description:**
Oma Auto peab sinu isikliku auto sõidupäevikut, et ettevõte saaks maksta sulle kuni 0,50 € kilomeetri eest maksuvabalt.

- Sõidud salvestuvad ise: hakka sõitma ja Oma Auto märkab sõitu, mõõdab pikkuse ja leiab, kust alustasid ja kus peatusid.
- Töö- või erasõit pühkimisega: paremale töö, vasakule era. Või vasta kohe pärast sõitu teavituses.
- Tööd käsitsi: alusta sõitu ise, kinnita odomeeter ja paranda lõpus armatuurlaua järgi.
- Odomeeter alati korras: iga sõit, nii töö- kui erasõit, liigutab odomeetrit edasi.
- Valmis päevik: kuu PDF eesti keeles - juht, auto, kuupäevad, eesmärk ning odomeetri näit iga sõidu alguses ja lõpus, kokku kilomeetrid ja makstav summa. Jaga või saada raamatupidajale.
- Aus ajalugu: muuda mis tahes sõitu ka hiljem - iga muudatus jääb ajalukku EMTA kontrolli jaoks.
- Leia oma ettevõte äriregistrist nime järgi.

Sõidud jäävad sinu telefoni. Kontot ega reklaami pole. Keeled: eesti, inglise ja vene.

Oma Auto aitab päevikut pidada, see ei ole maksunõu.

## Русский

**Name (30):** Oma Auto: журнал поездок
**Subtitle (30):** Журнал поездок ведётся сам
**Play short description (80):** Поездки записываются сами. Каждый месяц - готовый sõidupäevik в PDF.
**Promotional text (170):** Получай 0,50 €/км от своей фирмы без налога. Oma Auto записывает поездки, ты свайпом отмечаешь рабочие и личные, а в конце месяца журнал для фирмы готов.
**Keywords (100):** sõidupäevik,пробег,журнал поездок,одометр,компенсация,км,эстония,машина,бухгалтер,oü,emta
**Description:**
Oma Auto ведёт журнал поездок на твоей личной машине, чтобы фирма могла платить тебе до 0,50 € за км без налога.

- Поездки записываются сами: начинаешь ехать - Oma Auto замечает поездку, считает расстояние и находит, откуда и куда ты ехал.
- Работа или личное - свайпом: вправо работа, влево личное. Или ответь прямо в уведомлении после поездки.
- Рабочая поездка вручную: начни поездку сам, подтверди одометр и поправь его в конце по приборной панели.
- Одометр всегда сходится: каждая поездка, рабочая или личная, сдвигает одометр.
- Готовый журнал: PDF за месяц на эстонском - водитель, машина, даты, цель и одометр в начале и конце каждой поездки, итого км и сумма к выплате. Поделись или отправь бухгалтеру.
- Честная история: любую поездку можно поменять задним числом - каждое изменение остаётся в истории правок на случай проверки EMTA.
- Найди свою фирму в бизнес-регистре по названию.

Поездки хранятся только на телефоне. Без аккаунта и рекламы. Языки: русский, эстонский, английский.

Oma Auto помогает вести журнал и не является налоговой консультацией.

## App Review Information - Notes (вставить в поле Notes)

Oma Auto has no accounts, no login, no user-generated content visible to others and no paid features. A screen recording from a physical iPhone is attached.

1. Purpose and audience: in Estonia a company may reimburse an employee or board member up to 0.50 EUR per km (max 550 EUR per month) tax-free for work trips in a personal car, but only if a trip log (sõidupäevik) is kept: driver, car, date, purpose and odometer at the start and end of every trip. Oma Auto keeps this log automatically and produces a monthly PDF. Audience: owners of small Estonian companies and employees who drive their own car for work.

2. How to use: no login. A three-screen introduction explains the tax rule and asks for location and notifications (both can be declined). The Trips tab starts with clearly marked sample trips that can be opened, edited and deleted ("Delete samples"). Trips are detected automatically in the background with "Always" location; without it the user taps "Start a trip", confirms the odometer and taps "Finish". After a trip the user swipes it right (work) or left (personal) or answers in the notification. The Report tab shows the month's log; it asks for the driver, car and the company (searched by name in the public Estonian Business Register), then offers a PDF preview, "Share" and "Create email" (opens Mail).

3. Background location: used only to detect when a car trip starts (speed above 15 km/h) and ends (5 minutes without movement) and to measure its distance. Location never leaves the device. The Live Activity is shown only during a manual trip.

4. External services: our own backend on Railway, used only to search company names in the public Estonian Business Register (e-Äriregister); it stores nothing. Place names come from Apple's geocoder, the trip map from Apple Maps. No analytics, advertising, payment, push or AI services.

5. Regional differences: the log format follows Estonian rules; the app works the same in every country.

6. Regulated industry / third-party material: the app is a record-keeping tool, not tax or financial advice, and says so in the description and Terms. Company data comes from the public Estonian Business Register.

7. In-App Purchase: none.

## Скриншоты

- App Store: iPhone 6.9" (1320x2868), 4-5 штук с настоящими поездками: главная со списком поездок, свайп работа/личное, деталь поездки с картой, отчёт за месяц, превью PDF.
- Google Play: 2-8 скриншотов телефона (16:9 или 9:16, сторона 320-3840), иконка 512x512, feature graphic 1024x500.

## Запись экрана для App Review

На телефоне, 1-2 минуты: запуск → онбординг (разрешение геопозиции «Всегда», уведомления) → примеры поездок, свайп → ручная поездка (старт, одометр, финиш) → отчёт: водитель, машина, поиск фирмы → превью PDF → «Поделиться» → настройки (язык).

## Google Play - разрешения

Фоновая геопозиция (`ACCESS_BACKGROUND_LOCATION`) и foreground service типа location потребуют отдельной декларации в App content после загрузки первой AAB: описание фичи и видео (до 30 сек), где видно уведомление о разрешении и автоопределение поездки.
