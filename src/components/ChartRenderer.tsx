import  { useMemo } from 'react';
import type{ ChartConfig } from '../types';
import {
  BarChart, Bar, LineChart, Line, PieChart, Cell, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

// --- Logger Utility (Placeholder) ---
// In a real project, this would be in its own file, e.g., 'utils/logger.ts'
const logger = {
  info: (message: string, context?: object) => {
    console.log(`[INFO] ${new Date().toISOString()}: ${message}`, context || '');
  },
  warn: (message: string, context?: object) => {
    console.warn(`[WARN] ${new Date().toISOString()}: ${message}`, context || '');
  },
  error: (error: unknown, context: string) => {
    console.error(`[ERROR] ${new Date().toISOString()} in ${context}:`, error);
  },
};
// --- End Logger Utility ---

interface ChartRendererProps {
  config: ChartConfig;
  width?: number;
  height?: number;
}

// Fallback component to display when an error occurs
const ErrorDisplay = ({ message }: { message: string }) => (
  <div className="flex items-center justify-center h-full bg-red-50 rounded border border-red-200 p-4">
    <p className="text-red-600 text-center">{message}</p>
  </div>
);

export function ChartRenderer({ config, width = 400, height = 300 }: ChartRendererProps) {
  // Top-level try-catch to handle errors during component initialization or hook execution.
  try {
    const commonProps = useMemo(() => ({
      data: config.data,
      margin: { top: 20, right: 30, left: 20, bottom: 20 }
    }), [config.data]);

    const pieOuterRadius = useMemo(() => Math.min(width, height) / 3, [width, height]);
    
    const tooltipCursor = useMemo(() => ({ strokeDasharray: '3 3' }), []);

    const renderChart = useMemo(() => {
      // Inner try-catch specifically for chart rendering logic, which is prone to errors
      // from malformed config (e.g., mismatched keys, invalid data types).
      try {
        // Basic validation before rendering
        if (!config || !config.type || !config.data || !config.yAxisKeys || !config.colors) {
            const missingKeys = ['type', 'data', 'yAxisKeys', 'colors'].filter(k => !(config as any)[k]);
            logger.warn('Chart configuration is missing required properties', { missing: missingKeys });
            return <ErrorDisplay message={`Chart config is invalid. Missing: ${missingKeys.join(', ')}`} />;
        }
        
        logger.info(`Rendering chart of type: ${config.type}`, { title: config.title });

        switch (config.type) {
          case 'bar':
            return (
              <BarChart {...commonProps}>
                {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
                <XAxis dataKey={config.xAxisKey} />
                <YAxis />
                {config.showTooltip && <Tooltip />}
                {config.showLegend && <Legend />}
                {config.yAxisKeys.map((key, index) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    fill={config.colors[index % config.colors.length]} // Added modulo for safety
                    radius={config.customization?.barRadius || 0}
                  />
                ))}
              </BarChart>
            );

          case 'line':
            return (
              <LineChart {...commonProps}>
                {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
                <XAxis dataKey={config.xAxisKey} />
                <YAxis />
                {config.showTooltip && <Tooltip />}
                {config.showLegend && <Legend />}
                {config.yAxisKeys.map((key, index) => (
                  <Line
                    key={key}
                    type={config.customization?.smooth ? "monotone" : "linear"}
                    dataKey={key}
                    stroke={config.colors[index % config.colors.length]}
                    strokeWidth={config.customization?.strokeWidth || 2}
                    dot={config.customization?.dot !== false}
                  />
                ))}
              </LineChart>
            );

          // ... Other chart types like 'area', 'pie', 'scatter', 'radar', 'composed' would follow a similar pattern
          
          case 'pie':
            return (
              <PieChart>
                <Pie
                  data={config.data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={config.dataLabels ? (entry: any) => entry.name : false}
                  outerRadius={pieOuterRadius}
                  fill="#8884d8"
                  nameKey="name"
                  dataKey={config.yAxisKeys[0]} 
                >
                  {config.data.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={config.colors[index % config.colors.length]} />
                  ))}
                </Pie>
                {config.showTooltip && <Tooltip />}
                {config.showLegend && <Legend />}
              </PieChart>
            );

          default:
            logger.warn(`Invalid or unsupported chart type provided: ${config.type}`);
            return (
              <div className="flex items-center justify-center h-full bg-gray-100 rounded">
                <p className="text-gray-500">Invalid chart type: "{config.type}"</p>
              </div>
            );
        }
      } catch (err) {
        logger.error(err, 'ChartRenderer.renderChart');
        return <ErrorDisplay message="Error rendering chart. Please check the configuration." />;
      }
    }, [config, commonProps, pieOuterRadius, tooltipCursor]);

    return (
      <div className="w-full h-full bg-white rounded-lg border">
        {config.title && (
          <div className="p-4 border-b">
            <h3 className="text-lg font-semibold text-center">{config.title}</h3>
          </div>
        )}
        <div className="p-4">
          <ResponsiveContainer width="100%" height={height - (config.title ? 80 : 40)}>
            {renderChart}
          </ResponsiveContainer>
        </div>
      </div>
    );
  } catch (err) {
    logger.error(err, 'ChartRenderer');
    // This top-level catch handles errors outside the main render logic, e.g., in hooks.
    return <ErrorDisplay message="A critical error occurred in the chart component." />;
  }
}