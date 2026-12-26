import AuroraWidget from './AuroraWidget';
import AuroraWidgetSmall from './AuroraWidgetSmall.android';
import type { AuroraWidgetProps } from './AuroraWidget';

export const setWidgetSnapshots = (props: AuroraWidgetProps) => {
  AuroraWidget.updateSnapshot(props);
  AuroraWidgetSmall.updateSnapshot(props);
};
