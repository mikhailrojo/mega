# Кто быстрее (sprint-race)

Дети бегают с телефоном в руке, приложение по GPS меряет максимальную скорость и рисует график забега. Можно собраться в группу по коду из 4 цифр и смотреть, кто быстрее.

- appId: `sprint-race`, bundle id `com.firmandsteady.sprintrace`
- Забеги, имя и зверёк хранятся на телефоне, в группе на бэкенде только имя, зверёк и рекорд.
- Бэкенд: `backend/src/apps/sprint-race/`, маршруты `/v1/apps/sprint-race/groups`.

```bash
npm start
npm run ios
npm run typecheck && npm run lint
```
