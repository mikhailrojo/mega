import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { getSpeedLimit, setSpeedLimit } from './src/speed-limit-storage';
import { getIsTracking, getMissingPermission, PermissionProblem, startTracking, stopTracking } from './src/tracking';

const PERMISSION_MESSAGES: Record<PermissionProblem, string> = {
  notifications: 'Разреши уведомления в Настройках, иначе сигнал не придёт',
  'foreground-location': 'Разреши доступ к геопозиции в Настройках',
  'background-location': 'Выбери "Всегда" для геопозиции в Настройках, иначе в фоне не работает',
};

const COLOR_ACTIVE = '#16a34a';
const COLOR_IDLE = '#111827';
const COLOR_MUTED = '#6b7280';
const COLOR_WARNING = '#b91c1c';

export default function App() {
  const [limitText, setLimitText] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [permissionProblem, setPermissionProblem] = useState<PermissionProblem | undefined>(undefined);

  useEffect(() => {
    getSpeedLimit().then((storedLimit) => setLimitText(String(storedLimit)));
    getIsTracking().then(setIsTracking);
  }, []);

  const parsedLimit = Number(limitText);
  const isLimitValid = limitText !== '' && Number.isInteger(parsedLimit) && parsedLimit > 0;

  const handleStart = async () => {
    const missingPermission = await getMissingPermission();
    setPermissionProblem(missingPermission);
    if (missingPermission) {
      return;
    }
    await setSpeedLimit(parsedLimit);
    await startTracking();
    setIsTracking(true);
  };

  const handleStop = async () => {
    await stopTracking();
    setIsTracking(false);
  };

  const handleLimitChange = async (text: string) => {
    setLimitText(text);
    const nextLimit = Number(text);
    if (isTracking && text !== '' && Number.isInteger(nextLimit) && nextLimit > 0) {
      await setSpeedLimit(nextLimit);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Мой лимит, км/ч</Text>
      <TextInput
        style={styles.limitInput}
        value={limitText}
        onChangeText={handleLimitChange}
        keyboardType="number-pad"
        maxLength={3}
      />
      <Text style={styles.hint}>Сигнал при достижении лимита и на каждые следующие +10 км/ч</Text>

      <Pressable
        style={[styles.button, { backgroundColor: isTracking ? COLOR_ACTIVE : COLOR_IDLE }]}
        onPress={isTracking ? handleStop : handleStart}
        disabled={!isTracking && !isLimitValid}
      >
        <Text style={styles.buttonText}>{isTracking ? 'Слежу. Остановить' : 'Начать'}</Text>
      </Pressable>

      {permissionProblem ? (
        <Pressable onPress={() => Linking.openSettings()}>
          <Text style={styles.warning}>{PERMISSION_MESSAGES[permissionProblem]}</Text>
        </Pressable>
      ) : null}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  label: {
    fontSize: 18,
    color: COLOR_MUTED,
  },
  limitInput: {
    fontSize: 96,
    fontWeight: '700',
    color: COLOR_IDLE,
    textAlign: 'center',
    minWidth: 200,
  },
  hint: {
    fontSize: 14,
    color: COLOR_MUTED,
    textAlign: 'center',
  },
  button: {
    marginTop: 24,
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  warning: {
    color: COLOR_WARNING,
    textAlign: 'center',
    fontSize: 15,
  },
});
