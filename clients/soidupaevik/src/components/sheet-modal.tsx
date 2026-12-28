import type { ReactNode } from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS } from '../theme';

const ANDROID_PLATFORM = 'android';

export const SheetModal = ({ children, onClose }: { children: ReactNode; onClose: () => void }) => {
  const insets = useSafeAreaInsets();
  const isAndroid = Platform.OS === ANDROID_PLATFORM;
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[sheetStyles.frame, { paddingTop: isAndroid ? insets.top : 0, paddingBottom: isAndroid ? insets.bottom : 0 }]}>{children}</View>
    </Modal>
  );
};

const sheetStyles = StyleSheet.create({
  frame: { flex: 1, backgroundColor: COLORS.background },
});
