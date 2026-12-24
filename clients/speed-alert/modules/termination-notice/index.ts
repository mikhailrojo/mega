import { requireNativeModule } from 'expo';

type TerminationNoticeModule = {
  setNotice: (title: string, body: string) => void;
  clearNotice: () => void;
};

export const TerminationNotice = requireNativeModule<TerminationNoticeModule>('TerminationNotice');
