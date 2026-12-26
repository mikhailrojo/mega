import { Text, View } from 'react-native';

import { Avatar, getAnimal } from '../animals';
import { INK } from '../constants';
import { getParsedGroupCode } from '../group-code';

type GroupCodeBadgeProps = { code: string; size: number };

export const GroupCodeBadge = ({ code, size }: GroupCodeBadgeProps) => {
  const parsed = getParsedGroupCode(code);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.3 }}>
      {parsed.animalId ? <Avatar animal={getAnimal(parsed.animalId)} size={size * 1.3} /> : null}
      <Text style={{ fontSize: size, fontWeight: '700', color: INK, letterSpacing: size * 0.12, fontVariant: ['tabular-nums'] }}>{parsed.digits}</Text>
    </View>
  );
};
