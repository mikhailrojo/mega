import { PermissionProblem } from './tracking';

export const PERMISSION_MESSAGES: Record<PermissionProblem, string> = {
  notifications: 'Уведомления выключены - сигнал не придёт. Нажми, чтобы открыть Настройки',
  'foreground-location': 'Нет доступа к геопозиции. Нажми, чтобы открыть Настройки',
  'background-location': 'Выбери "Всегда" для геопозиции, иначе в фоне не работает. Нажми, чтобы открыть Настройки',
};
