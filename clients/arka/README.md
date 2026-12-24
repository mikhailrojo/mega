# Ärka

Будильник с мелодиями. appId: `arka`. iOS 26+, AlarmKit.

```bash
npm install
cp .env.example .env.local
npm run ios
npm test
```

Как работает будильник: приложение скачивает WAV с бэкенда в `Library/Sounds`, а затем через AlarmKit отдает системе время, дни недели и имя файла. Звонит уже iOS, даже если приложение выгружено и включен беззвучный режим. Для реального устройства укажи в `EXPO_PUBLIC_API_URL` IP своего Mac в локальной сети.
