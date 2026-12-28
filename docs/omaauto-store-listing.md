# Oma Auto - карточка в App Store и Google Play

Тексты живут в `clients/soidupaevik/store-metadata/ios/*.json` и `android/*.json`, этот файл собран из них. Проверка длины и того, что в fi/sv нет эстонских правил: `node clients/soidupaevik/store-metadata/check-lengths.mjs`. Загрузка: `node upload-ios.mjs` (тексты, URL, заметки для ревью из `review-notes.txt`), `node upload-android.mjs` (пробный прогон) и `node upload-android.mjs --commit`.

Ссылки:
- Политика конфиденциальности: https://omaauto.netlify.app/privacy
- Поддержка (Support URL): https://omaauto.netlify.app/support
- Сайт (Marketing URL): https://omaauto.netlify.app
- Условия: https://omaauto.netlify.app/terms (в App Store - Apple Standard EULA, ссылка на наши условия в конце описания)

Общее:
- Bundle ID / package: com.firmandsteady.omaauto, Apple ID: 6852686028, Play app id: 4973948378574228683
- Категория: Business (вторая в App Store - Productivity)
- Цена: Free + встроенные покупки, все страны кроме China mainland
- Встроенные покупки: com.firmandsteady.omaauto.pro.monthly (3,99 €/мес) и .pro.yearly (29 €/год) - автопродлеваемые подписки с бесплатным пробным периодом 7 дней; .pro.lifetime (39,99 €) - разовая покупка (non-consumable)
- Возраст: 4+ / Play: Everyone, IARC 3+ (во всех вопросах "нет"; местоположение другим пользователям не показывается)
- Целевая аудитория в Play: 18+
- Copyright: 2026 Firm and steady OU
- Шифрование: только HTTPS, `ITSAppUsesNonExemptEncryption = false` уже в сборке
- Content rights (App Store): использует сторонний контент (данные бизнес-регистра) и имеет право его использовать
- Контакт: misha.stepanov@icloud.com

Страны и правила:
- Эстония: до 0,50 €/км и не больше 550 € в месяц без налога, нужен sõidupäevik, правила EMTA, поиск фирмы в e-Äriregister.
- Финляндия: kilometrikorvaus 0,55 €/км в 2026 году, без месячного лимита, нужен ajopäiväkirja, правила Verohallinto.
- В fi и sv текстах нет EMTA, sõidupäevik, 550 €, OÜ и e-Äriregister. en-US (основной, его видят в обеих странах) упоминает обе страны.

## Что приложение отправляет наружу (основа для приватности)

- Поездки, геопозиция, маршруты, одометр, машина, фирма - только SQLite на телефоне.
- Аналитика: анонимные события (app_open, trip_started, trip_saved, report_sent, sample_report_opened, carplay_connected и т.п.) + случайный device-uuid, версия приложения и платформа идут на наш бэкенд (Railway) и там хранятся. Без геопозиции, адресов, одометра и имён. Не для трекинга, не передаются третьим лицам.
- Отзыв из приложения ("Написать нам"): текст, язык, версия приложения, device-uuid и по желанию email или телефон для ответа. Хранятся на бэкенде.
- Поиск фирмы: введённый текст + device-uuid идут на бэкенд, тот спрашивает e-Äriregister и ничего не хранит.
- Названия мест: системный геокодер (Apple / Google). Карта поездки: Apple Maps.
- Покупки обрабатывают App Store / Google Play, платёжные данные к нам не попадают.
- Уведомления локальные (в том числе напоминание при подключении к CarPlay), пушей нет. Рекламы нет.

## App Store → App Privacy (заполняется только в браузере)

Data Collected, ничего не используется для трекинга (Tracking: No):
- Usage Data → Product Interaction: Analytics. Not linked to the user.
- Identifiers → Device ID (случайный device-uuid приложения): Analytics, App Functionality. Not linked to the user.
- User Content → Other User Content (текст отзыва): App Functionality (поддержка). Linked to the user (может прийти вместе с контактом).
- Contact Info → Email Address и Phone Number (необязательно, только в отзыве): App Functionality. Linked to the user.
- Не собираются: Location (не покидает телефон), Search History (поиск фирмы не хранится), Purchases, Financial Info.

## Google Play → Data safety (обновить в браузере, раньше было "No data collected")

- Data collection: Yes. Шифрование в пути: Yes. Аккаунтов нет.
- App activity → App interactions: collected, not shared, не ephemeral, required, Analytics.
- App activity → In-app search history: collected, not shared, processed ephemerally, optional, App functionality.
- Device or other IDs: collected, not shared, required, Analytics и App functionality.
- Messages → Other in-app messages (отзыв): collected, not shared, optional, App functionality.
- Personal info → Email address и Phone number: collected, not shared, optional, App functionality.
- Location: not collected (не покидает телефон).
- Удаление: "Yes, users can request that data is deleted" - по почте misha.stepanov@icloud.com (так написано в политике).

<!-- Тексты ниже собраны из clients/soidupaevik/store-metadata/{ios,android}/*.json - правьте JSON и пересобирайте. -->

## English (App Store en-US - основной, показывается в Эстонии; Google Play en-US)

**App Store**
**Name (21/30):** Oma Auto: Sõidupäevik
**Subtitle (27/30):** Tax-free km log for Estonia
**Promotional text (158/170):** Drive your own car for work? Tap Start a trip and Oma Auto counts the km by GPS. At the end of the month, send a ready PDF report in one tap. First week free.
**Keywords (91/100):** sõidupäevik,emta,oü,kilomeetrid,hüvitis,läbisõit,odomeeter,mileage,trip,odometer,report,pdf
**What's New:** First release.

**Description:**

Oma Auto keeps the mileage log for your own car, so your company can pay you tax-free compensation for work kilometres.

One screen, one button. You see this month's sum. Tap «Start a trip» when you get in the car - Oma Auto counts the kilometres and the route by GPS, also while the app is in the background (just don't force-close it).

- Automatic recording: allow location «Always» and trips record themselves. Optional.
- CarPlay reminder: when your iPhone connects to CarPlay, Oma Auto reminds you to start the trip.
- Reports by month: every trip counts by default. Mark a trip «Don’t count» and it stays out of the report but keeps the odometer consistent.
- Odometer at the start and end of every trip - check it against your dashboard.
- Send the report: a ready PDF in one tap via the share sheet - to your accountant, by email or in a messenger.
- No trips yet? See a sample report.
- No questions after every trip.

Made for Estonia: up to 0.50 €/km and 550 € a month tax-free with a sõidupäevik (EMTA rules). Find your company in the Estonian Business Register by name.

Your trips and routes stay on your phone. No account, no ads. We only receive anonymous usage events (no location, no personal data) and feedback if you choose to send it. App languages: English, Estonian, Russian.

Oma Auto Pro
The first week is free - just use the app. After that, pick a plan: 3.99 € a month or 29 € a year. Or pay 39.99 € once for lifetime access. Prices may differ by country. Payment is charged to your Apple ID when you confirm the purchase. The subscription renews automatically unless you cancel it at least 24 hours before the end of the current period. Manage or cancel it in Settings > [your name] > Subscriptions.

Oma Auto helps you keep the log; it is not tax advice.

Privacy Policy: https://omaauto.netlify.app/privacy
Terms of Use: https://omaauto.netlify.app/terms

**Google Play**
**Title (21/30):** Oma Auto: Mileage Log
**Short description (78/80):** Tap Start a trip and GPS counts the km. Monthly PDF mileage report in one tap.

**Full description:**

Oma Auto keeps the mileage log for your own car, so your company can pay you tax-free compensation for work kilometres.

One screen, one button. You see this month's sum. Tap «Start a trip» when you get in the car - Oma Auto counts the kilometres and the route by GPS, also while the app is in the background (just don't force-close it).

- Automatic recording: allow location «Always» and trips record themselves. Optional.
- Reports by month: every trip counts by default. Mark a trip «Don’t count» and it stays out of the report but keeps the odometer consistent.
- Odometer at the start and end of every trip - check it against your dashboard.
- Send the report: a ready PDF in one tap via the share sheet - to your accountant, by email or in a messenger.
- No trips yet? See a sample report.
- No questions after every trip.

Made for Estonia and Finland:
- Estonia: up to 0.50 €/km and 550 € a month tax-free with a sõidupäevik (EMTA rules). Find your company in the Estonian Business Register by name.
- Finland: kilometrikorvaus 0.55 €/km in 2026, no monthly limit, with an ajopäiväkirja (Verohallinto rules).

Your trips and routes stay on your phone. No account, no ads. We only receive anonymous usage events (no location, no personal data) and feedback if you choose to send it. App languages: English, Estonian, Russian.

Oma Auto Pro
The first week is free - just use the app. After that, pick a plan: 3.99 € a month or 29 € a year. Or pay 39.99 € once for lifetime access. Prices may differ by country. Payment is charged to your Google Play account when you confirm the purchase. The subscription renews automatically unless you cancel it before the end of the current period. Manage or cancel it in Google Play > Payments & subscriptions > Subscriptions.

Oma Auto helps you keep the log; it is not tax advice.

Privacy Policy: https://omaauto.netlify.app/privacy
Terms of Use: https://omaauto.netlify.app/terms

## Русский (App Store ru, Google Play ru-RU) - Эстония

**App Store**
**Name (24/30):** Oma Auto: журнал поездок
**Subtitle (28/30):** Компенсация за км без налога
**Promotional text (170/170):** Ездишь по работе на своей машине? Нажми «Начать поездку» - Oma Auto посчитает км по GPS. В конце месяца отправь готовый PDF-отчёт в одно касание. Первая неделя бесплатно.
**Keywords (80/100):** sõidupäevik,пробег,одометр,километраж,машина,бухгалтер,отчёт,эстония,emta,oü,gps
**What's New:** Первый релиз.

**Description:**

Oma Auto ведёт журнал поездок на твоей личной машине, чтобы фирма могла платить тебе компенсацию за рабочие километры без налога.

Один экран, одна кнопка. Ты видишь сумму за этот месяц. Сел в машину - нажми «Начать поездку», и Oma Auto посчитает километры и маршрут по GPS, в том числе когда приложение свёрнуто (только не закрывай его полностью).

- Автоматическая запись: разреши геопозицию «Всегда», и поездки будут записываться сами. По желанию.
- Напоминание в CarPlay: когда iPhone подключается к CarPlay, Oma Auto напомнит начать поездку.
- Отчёты по месяцам: каждая поездка по умолчанию учитывается. Отметь поездку «Не учитывать» - она не попадёт в отчёт, но одометр останется непрерывным.
- Одометр в начале и в конце каждой поездки - сверь с приборной панелью.
- Отправить отчёт: готовый PDF в одно касание через меню «Поделиться» - бухгалтеру, на почту или в мессенджер.
- Поездок ещё нет? Посмотри пример отчёта.
- Никаких вопросов после каждой поездки.

Для Эстонии: до 0,50 €/км и 550 € в месяц без налога при ведении sõidupäevik (правила EMTA). Свою фирму можно найти в бизнес-регистре по названию.

Поездки и маршруты хранятся только на телефоне. Без аккаунта и рекламы. Мы получаем только анонимные события использования (без геопозиции и личных данных) и отзыв, если ты сам его отправишь. Языки приложения: русский, эстонский, английский.

Oma Auto Pro
Первая неделя бесплатно - просто пользуйся приложением. Потом выбери тариф: 3,99 € в месяц или 29 € в год. Или 39,99 € один раз - навсегда. Цены могут отличаться в разных странах. Оплата списывается с Apple ID при подтверждении покупки. Подписка продлевается автоматически, если не отменить её минимум за 24 часа до конца текущего периода. Управлять подпиской и отменить её можно в Настройки > [твоё имя] > Подписки.

Oma Auto помогает вести журнал и не является налоговой консультацией.

Политика конфиденциальности: https://omaauto.netlify.app/privacy
Условия использования: https://omaauto.netlify.app/terms

**Google Play**
**Title (24/30):** Oma Auto: журнал поездок
**Short description (75/80):** Нажми «Начать поездку» - км считает GPS. PDF-отчёт за месяц в одно касание.

**Full description:**

Oma Auto ведёт журнал поездок на твоей личной машине, чтобы фирма могла платить тебе компенсацию за рабочие километры без налога.

Один экран, одна кнопка. Ты видишь сумму за этот месяц. Сел в машину - нажми «Начать поездку», и Oma Auto посчитает километры и маршрут по GPS, в том числе когда приложение свёрнуто (только не закрывай его полностью).

- Автоматическая запись: разреши геопозицию «Всегда», и поездки будут записываться сами. По желанию.
- Отчёты по месяцам: каждая поездка по умолчанию учитывается. Отметь поездку «Не учитывать» - она не попадёт в отчёт, но одометр останется непрерывным.
- Одометр в начале и в конце каждой поездки - сверь с приборной панелью.
- Отправить отчёт: готовый PDF в одно касание через меню «Поделиться» - бухгалтеру, на почту или в мессенджер.
- Поездок ещё нет? Посмотри пример отчёта.
- Никаких вопросов после каждой поездки.

Для Эстонии: до 0,50 €/км и 550 € в месяц без налога при ведении sõidupäevik (правила EMTA). Свою фирму можно найти в бизнес-регистре по названию.

Поездки и маршруты хранятся только на телефоне. Без аккаунта и рекламы. Мы получаем только анонимные события использования (без геопозиции и личных данных) и отзыв, если ты сам его отправишь. Языки приложения: русский, эстонский, английский.

Oma Auto Pro
Первая неделя бесплатно - просто пользуйся приложением. Потом выбери тариф: 3,99 € в месяц или 29 € в год. Или 39,99 € один раз - навсегда. Цены могут отличаться в разных странах. Оплата списывается с аккаунта Google Play при подтверждении покупки. Подписка продлевается автоматически, если не отменить её до конца текущего периода. Управлять подпиской и отменить её можно в Google Play > Платежи и подписки > Подписки.

Oma Auto помогает вести журнал и не является налоговой консультацией.

Политика конфиденциальности: https://omaauto.netlify.app/privacy
Условия использования: https://omaauto.netlify.app/terms

## Suomi (App Store fi, Google Play fi-FI) - только финские правила

**App Store**
**Name (23/30):** Oma Auto: Ajopäiväkirja
**Subtitle (26/30):** Verovapaa kilometrikorvaus
**Promotional text (168/170):** Ajatko omalla autolla työasioissa? Aloita ajo yhdellä painikkeella, niin Oma Auto laskee kilometrit GPS:llä. Kuun lopussa lähetä valmis PDF-raportti. Viikko ilmaiseksi.
**Keywords (90/100):** ajokirja,kilometrit,matkamittari,työajot,verohallinto,gps,raportti,pdf,yrittäjä,matkakulut
**What's New:** Ensimmäinen julkaisu.

**Description:**

Oma Auto pitää ajopäiväkirjaa omalla autollasi, jotta työnantajasi voi maksaa työajoista verovapaata kilometrikorvausta - vuonna 2026 enintään 0,55 €/km ilman kuukausikattoa (Verohallinnon päätös).

Yksi näkymä, yksi painike. Näet tämän kuun summan. Aloita ajo yhdellä painikkeella, kun istut autoon - Oma Auto laskee kilometrit ja reitin GPS:llä myös taustalla (kunhan et sulje sovellusta kokonaan).

- Automaattinen tallennus: salli sijainti ”Aina”, niin ajot tallentuvat itsestään. Valinnainen.
- CarPlay-muistutus: kun iPhone yhdistyy CarPlayhin, Oma Auto muistuttaa aloittamaan ajon.
- Raportit kuukausittain: jokainen ajo lasketaan mukaan oletuksena. Merkitse ajo pois laskuista, niin se ei tule raporttiin, mutta matkamittarin lukemat pysyvät yhtenäisinä.
- Matkamittarin lukema jokaisen ajon alussa ja lopussa - tarkista se kojelaudasta.
- Lähetä raportti: valmis PDF yhdellä napautuksella jakovalikon kautta - kirjanpitäjälle, sähköpostilla tai viestisovelluksessa.
- Ei vielä ajoja? Katso esimerkkiraportti.
- Ei kysymyksiä jokaisen ajon jälkeen.

Ajot ja reitit pysyvät puhelimessasi. Ei tiliä, ei mainoksia. Saamme vain nimettömiä käyttötapahtumia (ei sijaintia, ei henkilötietoja) ja palautteen, jos itse lähetät sitä. Sovelluksen kielet: englanti, viro ja venäjä.

Oma Auto Pro
Ensimmäinen viikko on ilmainen - käytä sovellusta vapaasti. Sen jälkeen valitse tilaus: 3,99 € kuukaudessa tai 29 € vuodessa. Tai maksa kerran 39,99 € pysyvästä käytöstä. Hinnat voivat vaihdella maittain. Maksu veloitetaan Apple ID:ltäsi, kun vahvistat oston. Tilaus uusiutuu automaattisesti, ellei sitä peruta vähintään 24 tuntia ennen kuluvan jakson päättymistä. Hallitse tai peru tilaus kohdassa Asetukset > [nimesi] > Tilaukset.

Oma Auto auttaa pitämään ajopäiväkirjaa, se ei ole veroneuvontaa.

Tietosuojakäytäntö: https://omaauto.netlify.app/privacy
Käyttöehdot: https://omaauto.netlify.app/terms

**Google Play**
**Title (23/30):** Oma Auto: ajopäiväkirja
**Short description (79/80):** Aloita ajo yhdellä painikkeella, GPS laskee kilometrit. Kuun PDF-raportti heti.

**Full description:**

Oma Auto pitää ajopäiväkirjaa omalla autollasi, jotta työnantajasi voi maksaa työajoista verovapaata kilometrikorvausta - vuonna 2026 enintään 0,55 €/km ilman kuukausikattoa (Verohallinnon päätös).

Yksi näkymä, yksi painike. Näet tämän kuun summan. Aloita ajo yhdellä painikkeella, kun istut autoon - Oma Auto laskee kilometrit ja reitin GPS:llä myös taustalla (kunhan et sulje sovellusta kokonaan).

- Automaattinen tallennus: salli sijainti ”Aina”, niin ajot tallentuvat itsestään. Valinnainen.
- Raportit kuukausittain: jokainen ajo lasketaan mukaan oletuksena. Merkitse ajo pois laskuista, niin se ei tule raporttiin, mutta matkamittarin lukemat pysyvät yhtenäisinä.
- Matkamittarin lukema jokaisen ajon alussa ja lopussa - tarkista se kojelaudasta.
- Lähetä raportti: valmis PDF yhdellä napautuksella jakovalikon kautta - kirjanpitäjälle, sähköpostilla tai viestisovelluksessa.
- Ei vielä ajoja? Katso esimerkkiraportti.
- Ei kysymyksiä jokaisen ajon jälkeen.

Ajot ja reitit pysyvät puhelimessasi. Ei tiliä, ei mainoksia. Saamme vain nimettömiä käyttötapahtumia (ei sijaintia, ei henkilötietoja) ja palautteen, jos itse lähetät sitä. Sovelluksen kielet: englanti, viro ja venäjä.

Oma Auto Pro
Ensimmäinen viikko on ilmainen - käytä sovellusta vapaasti. Sen jälkeen valitse tilaus: 3,99 € kuukaudessa tai 29 € vuodessa. Tai maksa kerran 39,99 € pysyvästä käytöstä. Hinnat voivat vaihdella maittain. Maksu veloitetaan Google Play -tililtäsi, kun vahvistat oston. Tilaus uusiutuu automaattisesti, ellei sitä peruta ennen kuluvan jakson päättymistä. Hallitse tai peru tilaus kohdassa Google Play > Maksut ja tilaukset > Tilaukset.

Oma Auto auttaa pitämään ajopäiväkirjaa, se ei ole veroneuvontaa.

Tietosuojakäytäntö: https://omaauto.netlify.app/privacy
Käyttöehdot: https://omaauto.netlify.app/terms

## Svenska (App Store sv, Google Play sv-SE) - для шведоязычных в Финляндии

**App Store**
**Name (20/30):** Oma Auto: körjournal
**Subtitle (29/30):** Skattefri kilometerersättning
**Promotional text (168/170):** Kör du egen bil i jobbet? Starta resan med en knapp så räknar Oma Auto kilometrarna med GPS. I slutet av månaden skickar du en färdig PDF-rapport. Första veckan gratis.
**Keywords (98/100):** kilometrikorvaus,ajopäiväkirja,bilersättning,mätarställning,tjänsteresor,gps,rapport,pdf,bokföring
**What's New:** Första versionen.

**Description:**

Oma Auto för körjournal för din egen bil, så att din arbetsgivare kan betala skattefri kilometerersättning för tjänsteresor - i Finland högst 0,55 €/km år 2026, utan månadstak (Skatteförvaltningens beslut).

En vy, en knapp. Du ser månadens summa. Starta resan med en knapp när du sätter dig i bilen - Oma Auto räknar kilometrarna och rutten med GPS, även i bakgrunden (stäng bara inte appen helt).

- Automatisk registrering: tillåt plats ”Alltid” så registreras resorna av sig själva. Valfritt.
- Påminnelse i CarPlay: när din iPhone ansluter till CarPlay påminner Oma Auto dig om att starta resan.
- Rapporter per månad: varje resa räknas med som standard. Markera en resa som inte ska räknas, så hamnar den inte i rapporten men mätarställningen förblir obruten.
- Mätarställning i början och slutet av varje resa - kontrollera den mot instrumentpanelen.
- Skicka rapporten: en färdig PDF med ett tryck via delningsmenyn - till din bokförare, med e-post eller i en chattapp.
- Inga resor än? Se en exempelrapport.
- Inga frågor efter varje resa.

Resor och rutter stannar i din telefon. Inget konto, inga annonser. Vi tar bara emot anonyma användningshändelser (ingen plats, inga personuppgifter) och feedback om du själv skickar den. Appens språk: engelska, estniska och ryska.

Oma Auto Pro
Den första veckan är gratis - använd bara appen. Välj sedan ett abonnemang: 3,99 € i månaden eller 29 € om året. Eller betala 39,99 € en gång för livstidsåtkomst. Priserna kan variera mellan länder. Betalningen debiteras ditt Apple-ID när du bekräftar köpet. Prenumerationen förnyas automatiskt om du inte avslutar den minst 24 timmar före slutet av den aktuella perioden. Hantera eller avsluta den i Inställningar > [ditt namn] > Prenumerationer.

Oma Auto hjälper dig att föra körjournal, det är inte skatterådgivning.

Integritetspolicy: https://omaauto.netlify.app/privacy
Användarvillkor: https://omaauto.netlify.app/terms

**Google Play**
**Title (20/30):** Oma Auto: körjournal
**Short description (80/80):** Starta resan med en knapp, GPS räknar kilometrarna. Månadens PDF-rapport direkt.

**Full description:**

Oma Auto för körjournal för din egen bil, så att din arbetsgivare kan betala skattefri kilometerersättning för tjänsteresor - i Finland högst 0,55 €/km år 2026, utan månadstak (Skatteförvaltningens beslut).

En vy, en knapp. Du ser månadens summa. Starta resan med en knapp när du sätter dig i bilen - Oma Auto räknar kilometrarna och rutten med GPS, även i bakgrunden (stäng bara inte appen helt).

- Automatisk registrering: tillåt plats ”Alltid” så registreras resorna av sig själva. Valfritt.
- Rapporter per månad: varje resa räknas med som standard. Markera en resa som inte ska räknas, så hamnar den inte i rapporten men mätarställningen förblir obruten.
- Mätarställning i början och slutet av varje resa - kontrollera den mot instrumentpanelen.
- Skicka rapporten: en färdig PDF med ett tryck via delningsmenyn - till din bokförare, med e-post eller i en chattapp.
- Inga resor än? Se en exempelrapport.
- Inga frågor efter varje resa.

Resor och rutter stannar i din telefon. Inget konto, inga annonser. Vi tar bara emot anonyma användningshändelser (ingen plats, inga personuppgifter) och feedback om du själv skickar den. Appens språk: engelska, estniska och ryska.

Oma Auto Pro
Den första veckan är gratis - använd bara appen. Välj sedan ett abonnemang: 3,99 € i månaden eller 29 € om året. Eller betala 39,99 € en gång för livstidsåtkomst. Priserna kan variera mellan länder. Betalningen debiteras ditt Google Play-konto när du bekräftar köpet. Prenumerationen förnyas automatiskt om du inte avslutar den före slutet av den aktuella perioden. Hantera eller avsluta den i Google Play > Betalningar och prenumerationer > Prenumerationer.

Oma Auto hjälper dig att föra körjournal, det är inte skatterådgivning.

Integritetspolicy: https://omaauto.netlify.app/privacy
Användarvillkor: https://omaauto.netlify.app/terms

## Eesti keel (только Google Play, в App Store эстонского нет)

**Google Play**
**Title (21/30):** Oma Auto: sõidupäevik
**Short description (79/80):** Vajuta «Alusta sõitu» ja GPS loeb kilomeetrid. Kuu PDF-sõidupäevik ühe puutega.

**Full description:**

Oma Auto peab sinu isikliku auto sõidupäevikut, et ettevõte saaks maksta sulle tööga seotud kilomeetrite eest kompensatsiooni maksuvabalt - kuni 0,50 € kilomeetri eest ja kuni 550 € kuus (EMTA reeglid).

Üks ekraan, üks nupp. Näed selle kuu summat. Autosse istudes vajuta «Alusta sõitu» - Oma Auto loeb kilomeetrid ja marsruudi GPS-iga ka siis, kui äpp on taustal (lihtsalt ära sulge seda täielikult).

- Automaatne salvestamine: luba asukoht «Alati» ja sõidud salvestuvad ise. Valikuline.
- Aruanded kuude kaupa: iga sõit läheb vaikimisi arvesse. Märgi sõit «Ära arvesta» - see ei lähe aruandesse, aga odomeeter jääb järjepidevaks.
- Odomeetri näit iga sõidu alguses ja lõpus - kontrolli armatuurlaua järgi.
- Saada aruanne: valmis PDF ühe puutega jagamismenüü kaudu - raamatupidajale, e-postiga või sõnumirakenduses.
- Sõite veel pole? Vaata aruande näidist.
- Pärast igat sõitu küsimusi pole.
- Leia oma ettevõte äriregistrist nime järgi.


Sõidud ja marsruudid jäävad sinu telefoni. Kontot ega reklaami pole. Saame ainult anonüümseid kasutussündmusi (ilma asukoha ja isikuandmeteta) ning tagasisidet, kui ise seda saadad. Äpi keeled: eesti, inglise ja vene.

Oma Auto Pro
Esimene nädal on tasuta - lihtsalt kasuta äppi. Seejärel vali pakett: 3,99 € kuus või 29 € aastas. Või maksa üks kord 39,99 € ja kasuta igavesti. Hinnad võivad riigiti erineda. Makse võetakse sinu Google Play kontolt ostu kinnitamisel. Tellimus uueneb automaatselt, kui sa ei tühista seda enne jooksva perioodi lõppu. Halda või tühista tellimust: Google Play > Maksed ja tellimused > Tellimused.

Oma Auto aitab päevikut pidada, see ei ole maksunõu.

Privaatsuspoliitika: https://omaauto.netlify.app/privacy
Kasutustingimused: https://omaauto.netlify.app/terms

## App Review Information - Notes

Oma Auto has no accounts and no login, and no content visible to other users. A screen recording of the full flow is attached.

1. Purpose and audience: in Estonia and Finland a company may reimburse work trips made in an employee's or owner's personal car tax-free (Estonia: up to 0.50 EUR per km, max 550 EUR per month; Finland: 0.55 EUR per km in 2026), but only if a trip log is kept: date, purpose and odometer at the start and end of every trip. Oma Auto keeps this log on the phone and produces a monthly PDF report. Audience: owners of small companies and employees who drive their own car for work.

2. How to test (no login needed):
- A short introduction explains the rule and ends with the plans screen. Tap "Try free for a week" to use the app free for 7 days, or buy a plan. Location and notification permissions are asked later, in context, and can be declined.
- The main screen shows this month's sum and one button, "Start a trip". With no trips yet, tap "See a sample report" to open a clearly marked sample PDF (a sample can only be viewed, not sent).
- Tap "Start a trip", confirm the odometer and tap "Let's go". Tap "Finish the trip" to save it. Without driving the GPS distance is 0 km; the odometer can be corrected.
- Reports: the trips of the month. Every trip counts by default; open a trip and switch on "Don't count" to leave it out of the report (it stays for odometer continuity). "Send the report" creates the PDF and opens the iOS share sheet.
- Settings: country (Estonia / Finland), rate, language, subscription and a feedback form.

3. In-App Purchases: Oma Auto Pro - auto-renewable subscriptions com.firmandsteady.omaauto.pro.monthly (3.99 EUR) and com.firmandsteady.omaauto.pro.yearly (29 EUR), and a one-time non-consumable com.firmandsteady.omaauto.pro.lifetime (39.99 EUR). The subscriptions have no App Store free trial: instead the app itself is free for the first 7 days after the user taps "Try free for a week". After that week the app opens with the plans screen (prices, auto-renewal terms, Terms of Use and Privacy links, Restore purchases) and a plan is needed to continue. Plans are also in Settings > Subscription. To test the purchase, use a Sandbox account; a fresh install always starts with the free week.

4. Background location: used to measure the distance and route of a trip the user started, also while the app is in the background, and - only if the user allows location "Always" - to detect car trips automatically (speed above 15 km/h starts a trip, 5 minutes without movement ends it). Location and routes never leave the device. The Live Activity is shown only during a running trip.

5. CarPlay: the app does not show any CarPlay UI. When the iPhone connects to CarPlay while the app is running in the background, the app starts recording the trip (and shows a local notification "Trip started"); disconnecting ends it. The Live Activity shows the trip on the lock screen and the CarPlay dashboard.

6. External services: our own backend, used to (a) search company names in the public Estonian Business Register (nothing stored), (b) receive anonymous usage events (e.g. "trip started", "report sent"; a random install ID, no location, no personal data, not used for tracking) and (c) receive feedback the user writes in the app, optionally with an email or phone for a reply. Place names come from Apple's geocoder, the trip map from Apple Maps. No advertising, no third-party analytics, no push, no AI services.

7. Regulated topic: the app is a record-keeping tool, not tax or financial advice, and says so in the description and Terms of Use.

## Скриншоты

- App Store: iPhone 6.9" (1320x2868), 4-5 штук: главная с суммой месяца и кнопкой «Начать поездку», идущая поездка (Live Activity), отчёт за месяц с «Не учитывать», превью PDF, пример отчёта.
- Google Play: 2-8 скриншотов телефона (16:9 или 9:16, сторона 320-3840; для продвижения - 4+ штуки от 1080 px). Иконка 512x512 и feature graphic 1024x500 уже загружены.

## Запись экрана для App Review

На телефоне, 1-2 минуты: запуск → вступление → экран подписки (пробный период) → разрешения (геопозиция, уведомления) → «Посмотреть пример отчёта» → «Начать поездку» (одометр, «Поехали») → «Завершить поездку» → «Отчёты», «Не учитывать» на одной поездке → «Отправить отчёт» (PDF, окно «Поделиться») → настройки (страна, язык, отзыв).

## Google Play - разрешения

Фоновая геопозиция (`ACCESS_BACKGROUND_LOCATION`) и foreground service типа location потребуют отдельной декларации в App content после загрузки первой AAB: описание фичи и видео (до 30 сек), где видно запрос разрешения и запись поездки в фоне.
