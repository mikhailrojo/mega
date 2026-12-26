import AuroraWidget, { type AuroraWidgetProps } from './AuroraWidget';

export const setWidgetSnapshots = (props: AuroraWidgetProps) => {
  AuroraWidget.updateSnapshot(props);
};
