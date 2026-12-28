# Oma Auto - покупки в приложении

## Что заведено в сторах

Скрипты идемпотентные, можно запускать повторно: `clients/soidupaevik/store-metadata/create-iap-ios.mjs` и `create-iap-android.mjs`.

App Store (app 6852686028):
- Группа подписок "Oma Auto Pro", id группы `22765342`, локализации en-US, ru, fi.
- `com.firmandsteady.omaauto.pro.monthly` - 1 месяц, 3,99 € (база Эстония), уровень 1.
- `com.firmandsteady.omaauto.pro.yearly` - 1 год, 29 €, уровень 1 (тот же уровень, что и месячная).
- У обеих подписок бесплатный пробный период 7 дней для новых подписчиков во всех 174 странах.
- `com.firmandsteady.omaauto.pro.lifetime` - non-consumable, 39,99 €, остальные страны Apple считает сама от Эстонии.
- Доступность: все страны, кроме China mainland, новые страны включаются автоматически.

Google Play (план, скрипт готов, но пока не запускается - см. ниже):
- Одна подписка `com.firmandsteady.omaauto.pro` с базовыми планами `monthly` (P1M, 3,99 €) и `yearly` (P1Y, 29 €), цены по странам через `pricing:convertRegionPrices`.
- В каждом базовом плане предложение `free-trial-7d`: 7 дней бесплатно, только тем, у кого еще не было этой подписки.
- Разовый товар `com.firmandsteady.omaauto.pro.lifetime`, 39,99 €.
- Тексты en-US, ru-RU, et, fi-FI.

На iOS месячная и годовая - это два разных product id, на Android - одна подписка с двумя базовыми планами. В коде это значит: на iOS покупаем по sku, на Android по sku подписки плюс `offerToken` нужного плана.

## Что осталось руками

- Play Console: сервисному аккаунту `play-publisher@facebubble-play.iam.gserviceaccount.com` выдать доступ к Oma Auto (Users and permissions) с правом "Manage store presence" и финансовыми правами для товаров. Сейчас API на любой запрос по этому приложению отвечает 403.
- Play: загрузить хотя бы во внутреннее тестирование сборку с Play Billing (permission `com.android.vending.BILLING` придет из библиотеки покупок). Без такой сборки Play не дает заводить товары. Папки `android/` пока нет, ее создаст `expo prebuild`. Потом запустить `node create-iap-android.mjs`.
- App Store Connect: у каждого из трех товаров загрузить скриншот для ревью (экран с пейволлом), без него статус "Missing Metadata" и товар нельзя отправить. Через API это возможно только с готовой картинкой, поэтому после появления пейволла можно догрузить скриптом.
- Первые покупки отправляются на ревью вместе с версией приложения: в версии отметить товары в разделе "In-App Purchases and Subscriptions".
- Для подписок Apple требует в описании приложения ссылки на Terms of Use (EULA) и Privacy Policy, а на пейволле - цену, период и условия пробного периода.
- Paid Apps Agreement и банковские/налоговые данные в App Store Connect и платежный профиль в Play Console должны быть активны, иначе товары не загрузятся в приложении.

## Какую библиотеку брать

Рекомендация: `expo-iap`.

- Это обычный Expo-модуль: ставится через `npx expo install expo-iap`, подключается автолинковкой и config plugin, дальше `expo prebuild` как с остальными модулями. Своя сборка под Expo SDK 58 (в devDependencies `expo ^58`).
- Внутри StoreKit 2 на iOS и Play Billing на Android (через общий слой OpenIAP), без своего сервера и без стороннего аккаунта.
- `react-native-iap` - то же ядро OpenIAP от тех же авторов, но на Nitro Modules: лишняя зависимость `react-native-nitro-modules`, а для Expo-проекта плюсов нет.
- RevenueCat (`react-native-purchases`) имеет смысл, если нужны серверная проверка чеков, вебхуки, аналитика и A/B пейволлов без своего бэкенда. Минусы сейчас: нужен аккаунт и ключи, данные о покупках уходят третьей стороне, после бесплатного порога берут процент с выручки (точные условия не проверял). Для приложения без бэкенда, где все хранится на телефоне, это лишнее. Перейти на него позже можно без изменений в сторах - product id останутся теми же.

Версию ставить не моложе недели (в npm настроен `before` на 7 дней, сейчас это `expo-iap` 6.7.4).

## Как встроить

1. Подключение. Хук `useIAP()` сам открывает и закрывает соединение со стором. При старте приложения вызвать `fetchProducts({ skus: [...], type: 'subs' })` для подписок (iOS: monthly и yearly, Android: `com.firmandsteady.omaauto.pro`) и `fetchProducts({ skus: [lifetime], type: 'in-app' })`.

2. Покупка.
   - iOS: `requestPurchase({ type: 'subs', request: { apple: { sku } } })`.
   - Android: из продукта взять `subscriptionOffers`, найти нужный `basePlanIdAndroid`; если у плана есть предложение `free-trial-7d`, брать его `offerTokenAndroid`, иначе токен базового плана. Затем `requestPurchase({ type: 'subs', request: { google: { skus: [sku], subscriptionOffers: [{ sku, offerToken }] } } })`.
   - Lifetime: `requestPurchase({ type: 'in-app', request: { apple: { sku }, google: { skus: [sku] } } })`.
   - Результат приходит в `purchaseUpdatedListener` (или `onPurchaseSuccess` в `useIAP`). Открыть Pro, сохранить флаг локально и обязательно вызвать `finishTransaction({ purchase, isConsumable: false })`. На Android без этого (acknowledge) Play вернет деньги через 3 дня.

3. Восстановление. Кнопка "Восстановить покупки" вызывает `restorePurchases()`, потом `getAvailablePurchases()`; Apple требует эту кнопку на пейволле.

4. Проверка доступа без сети. При каждом запуске вызывать `getAvailablePurchases()` (или `hasActiveSubscriptions([...])` плюс проверку lifetime). На iOS это `Transaction.currentEntitlements` из StoreKit 2: Apple подписывает транзакции и кеширует их на устройстве, так что работает офлайн. На Android ответ берется из кеша Play Store на телефоне. Результат сохранять в локальное хранилище с датой окончания подписки: если стор не ответил, верить сохраненному значению до этой даты. Lifetime сохраняется навсегда. Своего сервера для проверки чеков пока не нужно; если появится - `verifyPurchase`.

5. Пробный период.
   - iOS: `isEligibleForIntroOfferIOS('22765342')` - id группы подписок. Если `true`, на пейволле писать "7 дней бесплатно", иначе показывать сразу цену.
   - Android: Play сам отдает предложение `free-trial-7d` только тем, кому оно положено. Есть оно в `subscriptionOffers` - пробный период доступен.

6. Тестирование. iOS: StoreKit-конфигурация в Xcode для симулятора или sandbox-аккаунт на устройстве (у sandbox неделя триала длится минуты). Android: аккаунт в License testers в Play Console и сборка из внутреннего тестирования.
