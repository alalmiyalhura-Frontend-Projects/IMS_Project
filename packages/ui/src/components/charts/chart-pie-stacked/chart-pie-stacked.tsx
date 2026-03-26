'use client';

import { TrendingUp } from 'lucide-react';
import { Pie, PieChart } from 'recharts';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@base/card';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@base/chart';

// const description = 'A pie chart with stacked sections';

const desktopData = [
  { month: 'january', desktop: 186, fill: 'var(--color-january)' },
  { month: 'february', desktop: 305, fill: 'var(--color-february)' },
  { month: 'march', desktop: 237, fill: 'var(--color-march)' },
  { month: 'april', desktop: 173, fill: 'var(--color-april)' },
  { month: 'may', desktop: 209, fill: 'var(--color-may)' },
];

const mobileData = [
  { month: 'january', mobile: 80, fill: 'var(--color-january)' },
  { month: 'february', mobile: 200, fill: 'var(--color-february)' },
  { month: 'march', mobile: 120, fill: 'var(--color-march)' },
  { month: 'april', mobile: 190, fill: 'var(--color-april)' },
  { month: 'may', mobile: 130, fill: 'var(--color-may)' },
];

const defaultChartData = [
  { data: desktopData, dataKey: 'desktop', outerRadius: 60, innerRadius: undefined },
  { data: mobileData, dataKey: 'mobile', innerRadius: 70, outerRadius: 90 },
];

const defaultChartConfig = {
  visitors: {
    label: 'Visitors',
  },
  desktop: {
    label: 'Desktop',
  },
  mobile: {
    label: 'Mobile',
  },
  january: {
    label: 'January',
    color: 'var(--chart-1)',
  },
  february: {
    label: 'February',
    color: 'var(--chart-2)',
  },
  march: {
    label: 'March',
    color: 'var(--chart-3)',
  },
  april: {
    label: 'April',
    color: 'var(--chart-4)',
  },
  may: {
    label: 'May',
    color: 'var(--chart-5)',
  },
} satisfies ChartConfig;

export function ChartPieStacked({
  chartData = defaultChartData,
  chartConfig = defaultChartConfig,
}: {
  chartData?: typeof defaultChartData;
  chartConfig?: ChartConfig;
}) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>Pie Chart - Stacked</CardTitle>
        <CardDescription>January - June 2024</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[250px]">
          <PieChart>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelKey="visitors"
                  nameKey="month"
                  indicator="line"
                  labelFormatter={(_, payload) => {
                    return chartConfig[payload?.[0]?.dataKey as keyof typeof chartConfig]
                      ?.label as string;
                  }}
                />
              }
            />
            {chartData?.flatMap((item, index) => {
              const first = item.data?.[0] as Record<string, unknown> | undefined;
              if (!first) return [];
              const keys = Object.keys(first).filter((k) => k !== 'month' && k !== 'fill');
              return keys.map((key) => (
                <Pie
                  key={`${key}-${index}`}
                  data={item.data}
                  dataKey={key}
                  outerRadius={item.outerRadius}
                  innerRadius={item.innerRadius}
                />
              ));
            })}
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Trending up by 5.2% this month <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          Showing total visitors for the last 6 months
        </div>
      </CardFooter>
    </Card>
  );
}
