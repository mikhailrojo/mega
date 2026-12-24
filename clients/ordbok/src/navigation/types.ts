import type { NavigatorScreenParams } from '@react-navigation/native';

export type WordDetailParams = {
  wordId: number;
  word: string;
};

export type SearchStackParamList = {
  SearchHome: undefined;
  WordDetail: WordDetailParams;
};

export type FavoritesStackParamList = {
  FavoritesHome: undefined;
  WordDetail: WordDetailParams;
};

export type SettingsStackParamList = {
  SettingsHome: undefined;
  TranslationLanguage: undefined;
  Feedback: undefined;
  About: undefined;
};

export type RootTabParamList = {
  SearchTab: NavigatorScreenParams<SearchStackParamList>;
  FavoritesTab: NavigatorScreenParams<FavoritesStackParamList>;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootTabParamList {}
  }
}
