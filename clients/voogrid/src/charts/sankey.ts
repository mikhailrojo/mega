export type SankeyFlow = {
  key: string;
  mw: number;
  color: string;
};

export type SankeyLayoutOptions = {
  width: number;
  height: number;
  barWidth: number;
  stackGap: number;
};

export type SankeyNode = SankeyFlow & {
  top: number;
  bottom: number;
};

export type SankeyRibbon = {
  key: string;
  color: string;
  path: string;
};

export type SankeyBar = {
  key: string;
  x: number;
  y: number;
  height: number;
  color: string;
};

export type SankeyLayout = {
  inflowNodes: SankeyNode[];
  outflowNodes: SankeyNode[];
  ribbons: SankeyRibbon[];
  bars: SankeyBar[];
};

const CENTER_KEY = 'center';
const DECIMALS = 1;

const getTotalMw = (flows: SankeyFlow[]): number => flows.reduce((total, flow) => total + flow.mw, 0);

const stackFlows = (flows: SankeyFlow[], scale: number, gap: number, offset: number): SankeyNode[] =>
  flows.reduce<SankeyNode[]>((placed, flow) => {
    const top = placed.at(-1) ? (placed.at(-1)?.bottom ?? 0) + gap : offset;
    return [...placed, { ...flow, top, bottom: top + flow.mw * scale }];
  }, []);

const round = (value: number): string => value.toFixed(DECIMALS);

const getRibbonPath = (fromX: number, from: SankeyNode, toX: number, to: SankeyNode): string => {
  const middleX = (fromX + toX) / 2;
  return [
    `M${fromX},${round(from.top)}`,
    `C${middleX},${round(from.top)} ${middleX},${round(to.top)} ${toX},${round(to.top)}`,
    `L${toX},${round(to.bottom)}`,
    `C${middleX},${round(to.bottom)} ${middleX},${round(from.bottom)} ${fromX},${round(from.bottom)}`,
    'Z',
  ].join(' ');
};

const toBar = (x: number) => (node: SankeyNode): SankeyBar => ({
  key: node.key,
  x,
  y: node.top,
  height: node.bottom - node.top,
  color: node.color,
});

export const getSankeyLayout = (
  inflows: SankeyFlow[],
  outflows: SankeyFlow[],
  centerColor: string,
  options: SankeyLayoutOptions,
): SankeyLayout => {
  const totalMw = Math.max(getTotalMw(inflows), getTotalMw(outflows), 1);
  const scale = (options.height - options.stackGap) / totalMw;
  const centerTop = options.stackGap / 2;
  const leftX = 0;
  const centerX = (options.width - options.barWidth) / 2;
  const rightX = options.width - options.barWidth;
  const inflowNodes = stackFlows(inflows, scale, options.stackGap, 0);
  const outflowNodes = stackFlows(outflows, scale, options.stackGap, 0);
  const centerInflows = stackFlows(inflows, scale, 0, centerTop);
  const centerOutflows = stackFlows(outflows, scale, 0, centerTop);
  const inflowRibbons = inflowNodes.flatMap((node, index) => {
    const centerNode = centerInflows.at(index);
    return centerNode
      ? [{ key: `in-${node.key}`, color: node.color, path: getRibbonPath(leftX + options.barWidth, node, centerX, centerNode) }]
      : [];
  });
  const outflowRibbons = outflowNodes.flatMap((node, index) => {
    const centerNode = centerOutflows.at(index);
    return centerNode
      ? [{ key: `out-${node.key}`, color: node.color, path: getRibbonPath(centerX + options.barWidth, centerNode, rightX, node) }]
      : [];
  });
  return {
    inflowNodes,
    outflowNodes,
    ribbons: [...inflowRibbons, ...outflowRibbons],
    bars: [
      ...inflowNodes.map(toBar(leftX)),
      ...outflowNodes.map(toBar(rightX)),
      { key: CENTER_KEY, x: centerX, y: centerTop, height: totalMw * scale, color: centerColor },
    ],
  };
};
