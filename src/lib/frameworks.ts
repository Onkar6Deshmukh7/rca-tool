export type Framework = {
  id: string;
  name: string;
  description: string;
  bestFor: string;
};

export const FRAMEWORKS: Framework[] = [
  {
    id: 'five-whys',
    name: '5 Whys',
    description:
      'A simple, iterative questioning technique that drills down from a surface symptom to the underlying root cause by repeatedly asking why a metric moved.',
    bestFor: 'Linear, process-based metric drops',
  },
  {
    id: 'fishbone',
    name: 'Fishbone (Ishikawa)',
    description:
      'A structured brainstorming framework that maps potential causes into branches (e.g., product, people, process, data) to reveal multi-factor drivers behind a metric change.',
    bestFor: 'Multi-factor engagement decline',
  },
  {
    id: 'mece',
    name: 'MECE Breakdown',
    description:
      'A decomposition approach that breaks the problem into mutually exclusive, collectively exhaustive slices (such as segments or dimensions) to localize where the metric is underperforming.',
    bestFor: 'Segmenting metric drops by dimension',
  },
  {
    id: 'funnel',
    name: 'Funnel Decomposition',
    description:
      'A stepwise analysis of each stage in a user or conversion funnel to identify exactly where drop-offs increase and which touchpoints are driving the overall metric change.',
    bestFor: 'Conversion or funnel data',
  },
  {
    id: 'cohort',
    name: 'Cohort Regression Analysis',
    description:
      'A quantitative method that models retention or repeat behavior across cohorts and features to isolate which changes or attributes are statistically associated with drops over time.',
    bestFor: 'Retention drops over time',
  },
];

