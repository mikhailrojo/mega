# backend (platform-api)

NestJS-бэкенд, один на все клиенты из `../clients`.

```bash
npm install
cp .env.example .env
npm run generate:tracks
npm run build && npm run start:prod
npm test
```

## Маршруты

- `GET /health`
- `GET /v1/apps/arka/tracks` - каталог мелодий Ärka
- `GET /v1/apps/arka/tracks/:trackId/audio` - WAV-файл мелодии
- `GET /v1/apps/gridvoog/snapshot?country=EE` - снапшот сети для Gridvoog: цены соседей, перетоки, баланс, "розетка". Собирается из Elering и Nord Pool, кэшируется на 5 минут. Если источники недоступны, отдается последний удачный снапшот.

- `GET /v1/apps/virmalised/forecast?lat=59.44&lon=24.75` - шанс увидеть сияние на 7 ночей для точки. Kp и 27-дневный прогноз от NOAA SWPC, облачность от Open-Meteo, темнота (Солнце ниже -12°) считается локально. Ночи 1-3 по прогнозу Kp (`confidence: forecast`), дальше по 27-дневному прогнозу (`outlook`). Космическая погода кэшируется на 15 минут, облака на 30 минут по точке, округлённой до 0.25°.

Мелодии Ärka синтезируются из нот скриптом `scripts/generate-tracks.ts`, это наша собственная музыка (CC0). Ноты и названия лежат в `src/apps/arka/constants/tracks.ts`.

Знак перетоков у Elering: минус - поток в Эстонию (импорт), плюс - экспорт. Тесты Gridvoog работают на реальных ответах Elering и Nord Pool от 24.12.2026 в `src/apps/gridvoog/__fixtures__/`.
