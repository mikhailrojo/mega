import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Tabs: undefined;
  Settings: undefined;
  Country: undefined;
};

export type RootNavigation = NativeStackNavigationProp<RootStackParamList>;
