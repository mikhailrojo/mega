# Who's Faster (Кто быстрее) - карточки в App Store и Google Play

Ссылки (после создания Netlify-сайта из `web/sprint-race`, имя сайта `sprint-race`):
- Политика конфиденциальности: https://sprint-race.netlify.app/privacy
- Поддержка (Support URL): https://sprint-race.netlify.app/support
- Сайт (Marketing URL): https://sprint-race.netlify.app

Общее:
- Bundle ID / package: com.firmandsteady.sprintrace (в нашем аккаунте App Store Connect свободен, проверено 26.12.2026). SKU: com.firmandsteady.sprintrace
- appId на бэкенде: sprint-race
- Категория: Health & Fitness (вторая - Sports). В Kids Category не ставим, см. "Решения" ниже
- Цена: бесплатно, все страны кроме China mainland
- Copyright: 2026 Firm and steady OU
- Шифрование: только HTTPS, `ITSAppUsesNonExemptEncryption = false` уже в сборке
- Языки приложения: русский, английский, эстонский

## Решения, которые нужны от человека

1. **Детская аудитория.** Приложением пользуются дети, а у детских приложений самые строгие правила:
   - Если поставить Kids Category (Apple) или указать в Google Play аудиторию младше 13, придётся выполнить Kids и Families правила: родительский барьер перед внешними ссылками (политика, «Поделиться»), без сторонней аналитики, согласие родителей на сбор данных (COPPA, GDPR-K).
   - Предлагаю: возраст 4+, аудитория в Google Play 13+, без Kids Category. В метаданных не писать «для детей» (Apple 2.3.8 запрещает это вне Kids Category).
   - Риск: ревьюер решит, что приложение детское. Решение за тобой.
2. **Имена в группах видят другие.** Это пользовательский контент (Apple 1.2): нужен способ убрать неприятного участника. Сейчас можно только выйти из группы. Если ревью придерётся, добавим создателю группы кнопку «Удалить участника».
3. **Демо-группа для ревьюера.** Перед отправкой создать группу с 3-4 участниками и вписать код в Notes, чтобы ревьюер увидел таблицу, не собирая друзей.

## App Privacy (Apple) - отвечать так

Data collected (всё "Not linked to the user", "Not used for tracking"):
- Identifiers → Device ID: App Functionality, Analytics (случайный UUID приложения)
- Usage Data → Product Interaction: Analytics (события использования)
- Health & Fitness → Fitness: App Functionality, Analytics (лучшая скорость в группе, скорость и длительность забега в событиях)
- User Content → Other User Content: App Functionality (имя-ник в группе, текст отзыва)
- Location → Coarse Location: Analytics (страна по IP в событиях)

Геопозиция (precise) с телефона не уходит, поэтому её не указываем.

Возрастная анкета: везде "None". Unrestricted Web Access: No. User-generated content: имена в закрытых группах по коду - отвечать честно (Yes, если спросят про обмен контентом между пользователями). Location sharing with others: No.

## Data safety (Google Play)

- Data collected: Device or other IDs (Analytics, App functionality), App interactions (Analytics), Fitness info (App functionality, Analytics), Other user-generated content (App functionality), Approximate location (Analytics)
- Data shared with third parties: No
- Encrypted in transit: Yes
- Users can request deletion: Yes, через Настройки → Написать нам
- Precise location: собирается только на устройстве, не передаётся - в форме не отмечаем

## English (U.S.) - primary

**Name (30):** Who's Faster: Run Speed
**Subtitle (30):** Sprint speed with friends
**Promotional text (170):** How fast do you really run? Sprint with your phone, see your top speed and a chart of your run, pass animals from a penguin to a giraffe and race your friends.
**Keywords (100):** sprint,running,speedometer,top speed,race,friends,gps,stopwatch,dash,km/h,jooks,бег
**Description:**
Who's Faster shows how fast you really run.

- Top speed: hold your phone and sprint. GPS measures your speed, a big speedometer follows you live.
- A chart of every run: see how you accelerated, where you peaked and how long it took.
- Pass the animals: penguin, mouse, chicken, squirrel, elephant, giraffe and, for the bravest, Usain Bolt.
- Pick a target: choose an animal and the phone beeps when you reach its speed.
- With friends: create a group, share the code (an animal and 4 digits) and see everyone's records live, and who is running right now.
- Pick your runner: kitty, bunny, teddy, fox, panda or frog.

No account, no ads. Your runs stay on your phone. Available in English, Estonian and Russian.

**What's New:** First release.

## Eesti keel

**Name:** Kes on kiirem: jooksukiirus
**Subtitle:** Sprindikiirus koos sõpradega
**Promotional text:** Kui kiiresti sa tegelikult jooksed? Jookse, telefon käes, vaata tippkiirust ja jooksu graafikut, jõua mööda loomadest pingviinist kaelkirjakuni ja võistle sõpradega.
**Keywords:** jooks,sprint,kiirus,spidomeeter,võistlus,sõbrad,gps,stopper,tippkiirus,running,speed
**Description:**
Kes on kiirem näitab, kui kiiresti sa tegelikult jooksed.

- Tippkiirus: võta telefon kätte ja jookse. GPS mõõdab kiirust, suur spidomeeter näitab seda reaalajas.
- Iga jooksu graafik: näed, kuidas kiirendasid, millal olid kõige kiirem ja kui kaua see võttis.
- Jõua loomadest mööda: pingviin, hiir, kana, orav, elevant, kaelkirjak ja kõige julgematele Usain Bolt.
- Vali eesmärk: vali loom ja telefon piiksub, kui jõuad tema kiiruseni.
- Sõpradega: loo grupp, jaga koodi (loom ja 4 numbrit) ja näe kõigi rekordeid reaalajas ning seda, kes praegu jookseb.
- Vali jooksja: kiisu, jänku, mõmmi, rebane, panda või konn.

Kontot ega reklaami pole. Jooksud jäävad sinu telefoni. Keeled: eesti, inglise ja vene.

## Русский

**Name:** Кто быстрее: скорость бега
**Subtitle:** Скорость спринта с друзьями
**Promotional text:** Как быстро ты бегаешь на самом деле? Беги с телефоном, смотри максимальную скорость и график забега, обгоняй зверей от пингвина до жирафа и соревнуйся с друзьями.
**Keywords:** бег,спринт,скорость,спидометр,соревнование,друзья,gps,секундомер,забег,running,speed
**Description:**
«Кто быстрее» показывает, как быстро ты бегаешь на самом деле.

- Максимальная скорость: возьми телефон в руку и беги. GPS меряет скорость, большой спидометр показывает её вживую.
- График каждого забега: видно, как ты разгонялся, где был пик и сколько это заняло.
- Обгоняй зверей: пингвин, мышь, курица, белка, слон, жираф и, для самых смелых, Усэйн Болт.
- Выбери цель: выбери зверя, и телефон пискнет, когда ты разгонишься до его скорости.
- С друзьями: создай группу, отправь код (зверёк и 4 цифры) и смотри рекорды всех вживую и кто бежит прямо сейчас.
- Выбери бегуна: котик, зайка, мишка, лиса, панда или лягушка.

Без аккаунта и рекламы. Забеги остаются на телефоне. Языки: русский, английский и эстонский.

## Google Play

**Title (30):** те же Name, что в App Store
**Short description (80):**
- en: Sprint with your phone, see your top speed and race your friends.
- et: Jookse telefoniga, vaata oma tippkiirust ja võistle sõpradega.
- ru: Беги с телефоном, смотри максимальную скорость и соревнуйся с друзьями.

**Full description:** те же Description, что в App Store.

**Графика:** иконка 512x512 (из `clients/sprint-race/assets/icon.png`), feature graphic 1024x500, 4-8 скриншотов телефона.

## App Review Information - Notes (вставить в поле Notes)

Who's Faster has no accounts, no login and no paid features. A screen recording from a physical iPhone, made outdoors during a real run, is attached because measuring speed needs GPS outdoors.

1. Purpose and audience: Who's Faster measures how fast a person runs a short sprint with the phone in hand, using GPS. It shows top speed, a chart of the run, playful speed milestones named after animals, an optional target that beeps when reached, and private groups where friends compare their records. Audience: people who want to know and compare their running speed with friends and family.

2. How to use: no setup or login. A two-page introduction explains running alone and with friends. Tap Run, allow location When In Use, wait for the 3-2-1 countdown and run outdoors. The run ends with Finish or automatically when you stop. Groups: Home → With friends → enter a nickname and pick an animal → Create my group, or join with a code made of an animal and 4 digits. The group creator can close the group to new members. Demo group for review: [CODE]. Settings (gear icon) has name, language, groups, privacy policy and a feedback form.

3. External services: our own backend on Railway (groups, feedback, anonymous usage events), MongoDB Atlas (database), Telegram Bot API (forwards feedback to the developer). No authentication, payment, advertising, tracking or AI services. Location is used only on the device and is never sent to the server.

4. Regional differences: none. The app works the same everywhere. It is not distributed in China mainland.

5. Regulated industry / third-party material: none.

6. In-App Purchase: none. The app is free with no purchases, subscriptions or ads.

## Скриншоты

iPhone 6.9" (1320x2868), 5 штук: главная с двумя карточками, забег со спидометром и целью, результат с графиком, «Кого ты обогнал», группа. Снять на симуляторе iPhone Pro Max с подставленными забегами.

## Запись экрана для App Review

Снять на телефоне на улице (Пункт управления → Запись экрана), 1-2 минуты: запуск → онбординг → выбор цели → «Бежать», разрешить геопозицию → отсчёт и настоящий забег → результат → группа по коду → Настройки (язык, политика, «Написать нам»). Приложить в App Review Information → Attachment.

## Что делает только человек

Apple:
1. Создать приложение в App Store Connect (bundle id com.firmandsteady.sprintrace, SKU выше)
2. Заполнить App Privacy по ответам выше
3. Один раз запустить интерактивный `eas build -p ios` из `clients/sprint-race` (EAS-проект, подпись). Push-ключ не нужен: пушей нет
4. Записать видео на телефоне на улице
5. Решить пункты из "Решения" выше

Google:
1. Создать приложение в Play Console (аккаунт организации Firm and steady OU; у личного аккаунта обязательный закрытый тест 12 тестеров на 14 дней)
2. Первую сборку `.aab` загрузить руками (`eas build -p android`), дальше `eas submit` через ключ сервисного аккаунта Google
3. Заполнить Data safety, анкету рейтинга (IARC), целевую аудиторию, контакты

Общее:
1. Создать Netlify-сайт из `web/sprint-race` (Import from Git, base directory `web/sprint-race`, имя `sprint-race`)
