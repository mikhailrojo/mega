import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { useStrings } from '../i18n/strings-context';
import { layout, typography } from '../styles';

type SheetProps = { visible: boolean; title: string; subtitle?: string; onClose: () => void; onDismiss?: () => void; children: ReactNode; background?: string };

export const Sheet = ({ visible, title, subtitle, onClose, onDismiss, children, background = '#FFFFFF' }: SheetProps) => {
  const { strings } = useStrings();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose} onDismiss={onDismiss}>
      <View style={{ flex: 1, backgroundColor: background }}>
        <View style={[layout.rowBetween, { paddingHorizontal: 20, paddingTop: 12 }]}>
          <View style={{ width: 70 }} />
          <View style={{ width: 70, alignItems: 'flex-end' }}>
            <Pressable onPress={onClose} style={{ height: 44, justifyContent: 'center' }}><Text style={typography.bodyStrong}>{strings.done}</Text></Pressable>
          </View>
        </View>
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={{ paddingHorizontal: 20, paddingBottom: 14, gap: 6 }}>
            <Text style={typography.title}>{title}</Text>
            {subtitle ? <Text style={typography.secondary}>{subtitle}</Text> : null}
          </View>
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
};
