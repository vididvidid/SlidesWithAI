import React, { useState, useCallback, useEffect } from 'react';
import {
  Bar,
  BarChart,
  Area,
  AreaChart as RechartsAreaChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart as RechartsLineChart,
  Pie,
  PieChart as RechartsPieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar as RechartsRadar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart as RechartsScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AreaChart,
  BarChart2,
  BarChart3,
  Download,
  LineChart,
  Minus,
  Palette,
  PieChart,
  Plus,
  Radar,
  ScatterChart,
  Table,
  Trash2,
  Upload,
} from 'lucide-react';

// --- UI Component Imports (assuming a library like shadcn/ui) ---
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';


// ===================================================================================
// --- TYPE DEFINITIONS ---
// These types would typically live in a separate `types.ts` file.
// ===================================================================================

const CHART_TYPES = [
  { id: 'bar', name: 'Bar Chart', icon: BarChart3 },
  { id: 'line', name: 'Line Chart', icon: LineChart },
  { id: 'area', name: 'Area Chart', icon: AreaChart },
  { id: 'pie', name: 'Pie Chart', icon: PieChart },
  { id: 'scatter', name: 'Scatter Plot', icon: ScatterChart },
  { id: 'radar', name: 'Radar Chart', icon: Radar },
  { id: 'composed', name: 'Composed Chart', icon: BarChart2 },
] as const;

type ChartType = typeof CHART_TYPES[number]['id'];

export interface ChartData {
  name: string;
  [key: string]: string | number;
}

export interface ChartConfig {
  type: ChartType;
  title: string;
  data: ChartData[];
  xAxisKey: string;
  yAxisKeys: string[];
  colors: string[];
  showLegend: boolean;
  showGrid: boolean;
  showTooltip: boolean;
  dataLabels: boolean;
  customization?: {
    barRadius?: number;
    smooth?: boolean;
    strokeWidth?: number;
    dot?: boolean;
    fillOpacity?: number;
  };
}

interface ChartEditorProps {
  config: ChartConfig;
  onUpdate: (config: ChartConfig) => void;
  onClose: () => void;
}

const createLogger = (componentName: string) => ({
  info: (message: string, data?: any) => console.info(`[${componentName}] INFO: ${message}`, data !== undefined ? data : ''),
  warn: (message: string, data?: any) => console.warn(`[${componentName}] WARN: ${message}`, data !== undefined ? data : ''),
  error: (message: string, error: any, context?: any) => {
    console.error(`--- [${componentName}] CRITICAL ERROR ---`);
    console.error(`Message: ${message}`);
    console.error('Error Object:', error);
    if (context) console.error('Context:', context);
    console.error(`--------------------------------------`);
  },
  log: (message: string, data?: any) => console.log(`[${componentName}] LOG: ${message}`, data !== undefined ? data : ''),
});

const DEFAULT_COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#d084d0', '#87d068', '#ffb347', '#ff8c94', '#a8e6cf'];

// ===================================================================================
// --- ChartEditor Component ---
// ===================================================================================

export function ChartEditor({ config, onUpdate, onClose }: ChartEditorProps) {
  const logger = createLogger('ChartEditor');
  const [localConfig, setLocalConfig] = useState<ChartConfig>(config);
  const [editingData, setEditingData] = useState<ChartData[]>(config.data);
  const [newRowData, setNewRowData] = useState<Record<string, string>>({});

  useEffect(() => {
    logger.info('Component Mounted.');
    return () => logger.info('Component Unmounted.');
  }, []);

  useEffect(() => {
    logger.info('Config prop changed, syncing local state.', { newConfig: config });
    setLocalConfig(config);
    setEditingData(config.data);
  }, [config, logger]);

  const updateConfig = useCallback((updates: Partial<ChartConfig>) => {
    try {
      const newConfig = { ...localConfig, ...updates };
      logger.log('Updating local config and calling onUpdate prop.', { updates, newConfig });
      setLocalConfig(newConfig);
      onUpdate(newConfig);
    } catch(error) {
      logger.error('Failed to update config.', error, { updates });
    }
  }, [localConfig, onUpdate, logger]);

  const updateData = useCallback((newData: ChartData[]) => {
    try {
      logger.log('Updating chart data.', { newData });
      setEditingData(newData);
      updateConfig({ data: newData });
    } catch(error) {
      logger.error('Failed to update data.', error, { newData });
    }
  }, [updateConfig, logger]);

  const addDataRow = useCallback(() => {
    try {
      logger.log('Adding new data row.', { newRowData });
      const newRow: ChartData = { name: `Item ${editingData.length + 1}` };
      localConfig.yAxisKeys.forEach(key => { newRow[key] = 0; });
      
      Object.entries(newRowData).forEach(([key, value]) => {
        const numValue = parseFloat(value);
        newRow[key] = isNaN(numValue) ? value : numValue;
      });

      updateData([...editingData, newRow]);
      setNewRowData({});
    } catch(error) {
      logger.error('Failed to add data row.', error, { newRowData });
    }
  }, [editingData, localConfig.yAxisKeys, newRowData, updateData, logger]);
  
  const deleteDataRow = useCallback((index: number) => {
    try {
      logger.log('Deleting data row.', { index });
      updateData(editingData.filter((_, i) => i !== index));
    } catch(error) {
      logger.error('Failed to delete data row.', error, { index });
    }
  }, [editingData, updateData, logger]);

  const updateDataCell = useCallback((rowIndex: number, key: string, value: string) => {
    try {
      const newData = [...editingData];
      const numValue = parseFloat(value);
      newData[rowIndex][key] = (key !== 'name' && !isNaN(numValue)) ? numValue : value;
      updateData(newData);
    } catch(error) {
      logger.error('Failed to update data cell.', error, { rowIndex, key, value });
    }
  }, [editingData, updateData, logger]);

  const addDataColumn = useCallback(() => {
    try {
      const columnName = `Column ${localConfig.yAxisKeys.length + 1}`;
      logger.log('Adding new data column.', { columnName });
      
      const newYAxisKeys = [...localConfig.yAxisKeys, columnName];
      const newData = editingData.map(row => ({ ...row, [columnName]: 0 }));
      
      updateData(newData);
      updateConfig({ 
        yAxisKeys: newYAxisKeys,
        colors: [...localConfig.colors, DEFAULT_COLORS[newYAxisKeys.length - 1] || '#8884d8']
      });
    } catch(error) {
      logger.error('Failed to add data column.', error);
    }
  }, [localConfig, editingData, updateData, updateConfig, logger]);
  
  const removeDataColumn = useCallback((columnKey: string) => {
    try {
      logger.log('Removing data column.', { columnKey });
      const keyIndex = localConfig.yAxisKeys.findIndex(key => key === columnKey);
      if (keyIndex === -1) return;

      const newYAxisKeys = localConfig.yAxisKeys.filter(key => key !== columnKey);
      const newColors = localConfig.colors.filter((_, index) => index !== keyIndex);
      
      const newData = editingData.map(row => { 
        const { [columnKey]: _, ...rest } = row; 
        // FIX: Assert the type here because TypeScript can't infer it correctly.
        return rest as ChartData; 
      });

      updateData(newData);
      updateConfig({ yAxisKeys: newYAxisKeys, colors: newColors });
    } catch(error) {
      logger.error('Failed to remove data column.', error, { columnKey });
    }
  }, [localConfig, editingData, updateData, updateConfig, logger]);

  const updateColumnName = useCallback((oldKey: string, newKey: string) => {
    try {
      if (oldKey === newKey || !newKey) return;
      logger.log('Updating column name.', { from: oldKey, to: newKey });
      
      const newYAxisKeys = localConfig.yAxisKeys.map(key => key === oldKey ? newKey : key);
      const newData = editingData.map(row => { 
        const { [oldKey]: value, ...rest } = row; 
        // FIX: Assert the type here as well for the same reason.
        return { ...rest, [newKey]: value } as ChartData; 
      });

      updateData(newData);
      updateConfig({ yAxisKeys: newYAxisKeys });
    } catch(error) {
      logger.error('Failed to update column name.', error, { oldKey, newKey });
    }
  }, [localConfig.yAxisKeys, editingData, updateData, updateConfig, logger]);

  const loadSampleData = useCallback(() => {
    try {
      logger.info('Loading sample data.');
      const sampleData: ChartData[] = [
        { name: 'Jan', Revenue: 4000, Expenses: 2400, Profit: 1600 },
        { name: 'Feb', Revenue: 3000, Expenses: 1398, Profit: 1602 },
        { name: 'Mar', Revenue: 2000, Expenses: 9800, Profit: -7800 },
        { name: 'Apr', Revenue: 2780, Expenses: 3908, Profit: -1128 },
        { name: 'May', Revenue: 1890, Expenses: 4800, Profit: -2910 },
        { name: 'Jun', Revenue: 2390, Expenses: 3800, Profit: -1410 }
      ];
      updateData(sampleData);
      updateConfig({ yAxisKeys: ['Revenue', 'Expenses', 'Profit'], colors: ['#8884d8', '#82ca9d', '#ffc658'], xAxisKey: 'name' });
    } catch(error) {
      logger.error('Failed to load sample data.', error);
    }
  }, [updateData, updateConfig, logger]);

  const exportData = useCallback(() => {
    try {
      logger.info('Exporting data to JSON.');
      const dataStr = JSON.stringify(editingData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'chart-data.json';
      link.click();
      URL.revokeObjectURL(url);
    } catch(error) {
      logger.error('Failed to export data.', error);
    }
  }, [editingData, logger]);

  const importData = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    logger.info('Importing data from file.', { fileName: file.name });
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (Array.isArray(data) && data.length > 0) {
          updateData(data);
          const keys = Object.keys(data[0]).filter(key => key !== 'name');
          updateConfig({ 
            yAxisKeys: keys, 
            colors: keys.map((_, i) => DEFAULT_COLORS[i % DEFAULT_COLORS.length] || '#8884d8') 
          });
          logger.info('Successfully imported and parsed JSON data.');
        } else {
          logger.warn('Imported JSON is not a valid data array.');
        }
      } catch (error) {
        logger.error('Failed to parse imported JSON file.', error);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }, [updateData, updateConfig, logger]);

  const renderChart = () => {
    logger.log(`Rendering chart preview for type: "${localConfig.type}"`);
    try {
      const commonProps = { data: editingData, margin: { top: 20, right: 30, left: 20, bottom: 20 } };

      switch (localConfig.type) {
        case 'bar':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart {...commonProps}>
                {localConfig.showGrid && <CartesianGrid strokeDasharray="3 3" />}
                <XAxis dataKey={localConfig.xAxisKey} />
                <YAxis />
                {localConfig.showTooltip && <Tooltip />}
                {localConfig.showLegend && <Legend />}
                {localConfig.yAxisKeys.map((key, index) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    fill={localConfig.colors[index]}
                    radius={[localConfig.customization?.barRadius || 0, localConfig.customization?.barRadius || 0, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          );
        case 'line':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <RechartsLineChart {...commonProps}>
                {localConfig.showGrid && <CartesianGrid strokeDasharray="3 3" />}
                <XAxis dataKey={localConfig.xAxisKey} />
                <YAxis />
                {localConfig.showTooltip && <Tooltip />}
                {localConfig.showLegend && <Legend />}
                {localConfig.yAxisKeys.map((key, index) => (
                  <Line
                    key={key}
                    type={localConfig.customization?.smooth ? "monotone" : "linear"}
                    dataKey={key}
                    stroke={localConfig.colors[index]}
                    strokeWidth={localConfig.customization?.strokeWidth || 2}
                    dot={localConfig.customization?.dot !== false}
                  />
                ))}
              </RechartsLineChart>
            </ResponsiveContainer>
          );
        case 'area':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <RechartsAreaChart {...commonProps}>
                {localConfig.showGrid && <CartesianGrid strokeDasharray="3 3" />}
                <XAxis dataKey={localConfig.xAxisKey} />
                <YAxis />
                {localConfig.showTooltip && <Tooltip />}
                {localConfig.showLegend && <Legend />}
                {localConfig.yAxisKeys.map((key, index) => (
                  <Area
                    key={key}
                    type={localConfig.customization?.smooth ? "monotone" : "linear"}
                    dataKey={key}
                    stackId="1"
                    stroke={localConfig.colors[index]}
                    fill={localConfig.colors[index]}
                    fillOpacity={localConfig.customization?.fillOpacity || 0.6}
                  />
                ))}
              </RechartsAreaChart>
            </ResponsiveContainer>
          );
        case 'pie':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={editingData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={localConfig.dataLabels ? ((props: { name?: string }) => props.name ?? '') : false}
                  outerRadius={100}
                  fill="#8884d8"
                  nameKey="name"
                  dataKey={localConfig.yAxisKeys[0]}
                >
                  {editingData.map((_entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={localConfig.colors[index % localConfig.colors.length]}
                    />
                  ))}
                </Pie>
                {localConfig.showTooltip && <Tooltip />}
                {localConfig.showLegend && <Legend />}
              </RechartsPieChart>
            </ResponsiveContainer>
          );
        case 'scatter':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <RechartsScatterChart {...commonProps}>
                {localConfig.showGrid && <CartesianGrid strokeDasharray="3 3" />}
                <XAxis type="number" dataKey={localConfig.yAxisKeys[0]} name={localConfig.yAxisKeys[0]}/>
                <YAxis type="number" dataKey={localConfig.yAxisKeys[1] || localConfig.yAxisKeys[0]} name={localConfig.yAxisKeys[1] || localConfig.yAxisKeys[0]}/>
                {localConfig.showTooltip && <Tooltip cursor={{ strokeDasharray: '3 3' }} />}
                <Scatter name="Data" data={editingData} fill={localConfig.colors[0]} />
              </RechartsScatterChart>
            </ResponsiveContainer>
          );
        case 'radar':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={editingData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="name" />
                <PolarRadiusAxis />
                {localConfig.showTooltip && <Tooltip />}
                {localConfig.showLegend && <Legend />}
                {localConfig.yAxisKeys.map((key, index) => (
                  <RechartsRadar
                    key={key}
                    name={key}
                    dataKey={key}
                    stroke={localConfig.colors[index]}
                    fill={localConfig.colors[index]}
                    fillOpacity={0.6}
                  />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          );
        case 'composed':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart {...commonProps}>
                {localConfig.showGrid && <CartesianGrid strokeDasharray="3 3" />}
                <XAxis dataKey={localConfig.xAxisKey} />
                <YAxis />
                {localConfig.showTooltip && <Tooltip />}
                {localConfig.showLegend && <Legend />}
                {localConfig.yAxisKeys.map((key, index) =>
                  index % 2 === 0 ? (
                    <Bar key={key} dataKey={key} fill={localConfig.colors[index]} />
                  ) : (
                    <Line key={key} type="monotone" dataKey={key} stroke={localConfig.colors[index]} />
                  )
                )}
              </ComposedChart>
            </ResponsiveContainer>
          );
        default:
          logger.warn("No chart type selected for preview.");
          return <div className="text-center p-8 text-gray-500">Select a chart type to see a preview.</div>;
      }
    } catch (error) {
      logger.error('Failed to render chart preview.', error, { localConfig });
      return <div className="text-center p-8 text-red-600 bg-red-50 rounded-md">Error rendering chart preview. Check data and configuration.</div>;
    }
  };

  const dataKeys = editingData.length > 0 ? Object.keys(editingData[0]) : [];
  
  try {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full h-[90vh] flex flex-col">

          {/* Editor Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div>
              <h2 className="text-xl font-semibold">Chart Editor</h2>
              <p className="text-sm text-gray-600">Create and customize your chart</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button onClick={onClose}>Apply Changes</Button>
            </div>
          </div>

          {/* Main Content with Tabs */}
          <div className="flex-1 overflow-hidden">
            <Tabs defaultValue="design" className="h-full flex flex-col">
              <TabsList className="grid w-full grid-cols-4 mx-6 mt-4">
                <TabsTrigger value="design">Design</TabsTrigger>
                <TabsTrigger value="data">Data</TabsTrigger>
                <TabsTrigger value="style">Style</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </TabsList>
              
              <div className="flex-1 overflow-auto p-6">
                
                {/* Design Tab: Chart Type and General Config */}
                <TabsContent value="design" className="space-y-6">
                  <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="w-4 h-4" />Chart Type</CardTitle></CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-4 gap-3">
                        {CHART_TYPES.map((type) => { 
                          const Icon = type.icon;
                          return (
                            <Button key={type.id} variant={localConfig.type === type.id ? "default" : "outline"} className="h-20 flex flex-col gap-2" onClick={() => updateConfig({ type: type.id })}>
                              <Icon className="w-6 h-6" /><span className="text-xs">{type.name}</span>
                            </Button>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle>Chart Configuration</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="title">Chart Title</Label>
                        <Input id="title" value={localConfig.title || ''} onChange={(e) => updateConfig({ title: e.target.value })} placeholder="Enter chart title" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="xAxis">X-Axis Field (Category)</Label>
                          <Select value={localConfig.xAxisKey} onValueChange={(value) => updateConfig({ xAxisKey: value })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>{dataKeys.map(key => (<SelectItem key={key} value={key}>{key}</SelectItem>))}</SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center space-x-2"><Switch id="legend" checked={localConfig.showLegend} onCheckedChange={(checked) => updateConfig({ showLegend: checked })} /><Label htmlFor="legend">Show Legend</Label></div>
                        <div className="flex items-center space-x-2"><Switch id="grid" checked={localConfig.showGrid} onCheckedChange={(checked) => updateConfig({ showGrid: checked })} /><Label htmlFor="grid">Show Grid</Label></div>
                        <div className="flex items-center space-x-2"><Switch id="tooltip" checked={localConfig.showTooltip} onCheckedChange={(checked) => updateConfig({ showTooltip: checked })} /><Label htmlFor="tooltip">Show Tooltip</Label></div>
                        <div className="flex items-center space-x-2"><Switch id="dataLabels" checked={localConfig.dataLabels} onCheckedChange={(checked) => updateConfig({ dataLabels: checked })} /><Label htmlFor="dataLabels">Data Labels</Label></div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Data Tab: Table, Columns, Import/Export */}
                <TabsContent value="data" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center gap-2"><Table className="w-4 h-4" />Data Table</div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={loadSampleData}>Load Sample</Button>
                          <Button size="sm" variant="outline" onClick={exportData}><Download className="w-4 h-4 mr-2" />Export</Button>
                          <div className="relative">
                            <input type="file" accept=".json" onChange={importData} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                            <Button size="sm" variant="outline" asChild><label><Upload className="w-4 h-4 mr-2" />Import</label></Button>
                          </div>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="mb-4 space-y-2">
                        <Label>Data Columns (Y-Axis)</Label>
                        <div className="flex flex-wrap gap-2">
                          {localConfig.yAxisKeys.map((key, index) => (
                            <Badge key={key} variant="secondary" className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: localConfig.colors[index] }} />
                              <Input value={key} onChange={(e) => updateColumnName(key, e.target.value)} className="border-none bg-transparent p-0 h-auto text-xs w-20 focus:ring-0" />
                              <Button size="sm" variant="ghost" className="h-4 w-4 p-0" onClick={() => removeDataColumn(key)}><Minus className="w-3 h-3" /></Button>
                            </Badge>
                          ))}
                          <Button size="sm" variant="outline" onClick={addDataColumn}><Plus className="w-4 h-4 mr-1" />Add Column</Button>
                        </div>
                      </div>
                      <div className="border rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="p-2 text-left font-medium">{localConfig.xAxisKey}</th>
                              {localConfig.yAxisKeys.map(key => (<th key={key} className="p-2 text-left font-medium">{key}</th>))}
                              <th className="p-2 w-12"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {editingData.map((row, rowIndex) => (
                              <tr key={rowIndex} className="border-t">
                                <td className="p-2"><Input value={row.name} onChange={(e) => updateDataCell(rowIndex, 'name', e.target.value)} className="border-none bg-transparent p-1 h-8" /></td>
                                {localConfig.yAxisKeys.map(key => (
                                  <td key={key} className="p-2"><Input type="number" value={row[key] || ''} onChange={(e) => updateDataCell(rowIndex, key, e.target.value)} className="border-none bg-transparent p-1 h-8" /></td>
                                ))}
                                <td className="p-2"><Button size="sm" variant="ghost" onClick={() => deleteDataRow(rowIndex)}><Trash2 className="w-4 h-4" /></Button></td>
                              </tr>
                            ))}
                            <tr className="border-t bg-gray-50">
                              <td className="p-2"><Input value={newRowData.name || ''} onChange={(e) => setNewRowData({ ...newRowData, name: e.target.value })} placeholder="New item name" className="border-none bg-transparent p-1 h-8" /></td>
                              {localConfig.yAxisKeys.map(key => (
                                <td key={key} className="p-2"><Input type="number" value={newRowData[key] || ''} onChange={(e) => setNewRowData({ ...newRowData, [key]: e.target.value })} placeholder="0" className="border-none bg-transparent p-1 h-8" /></td>
                              ))}
                              <td className="p-2"><Button size="sm" onClick={addDataRow}><Plus className="w-4 h-4" /></Button></td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Style Tab: Colors and Chart-Specific Customizations */}
                <TabsContent value="style" className="space-y-6">
                  <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Palette className="w-4 h-4" />Colors & Style</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label>Color Palette</Label>
                        <div className="grid grid-cols-5 gap-2 mt-2">
                          {localConfig.yAxisKeys.map((key, index) => (
                            <div key={key} className="space-y-2">
                              <Label className="text-xs">{key}</Label>
                              <input type="color" value={localConfig.colors[index] || '#8884d8'} onChange={(e) => { const newColors = [...localConfig.colors]; newColors[index] = e.target.value; updateConfig({ colors: newColors }); }} className="w-full h-8 rounded border" />
                            </div>
                          ))}
                        </div>
                      </div>
                      {localConfig.type === 'bar' && (
                        <div>
                          <Label>Bar Corner Radius</Label>
                          <Slider value={[localConfig.customization?.barRadius || 0]} onValueChange={([value]) => updateConfig({ customization: { ...localConfig.customization, barRadius: value } })} max={20} step={1} className="mt-2" />
                        </div>
                      )}
                      {(localConfig.type === 'line' || localConfig.type === 'area') && (
                        <>
                          <div>
                            <Label>Stroke Width</Label>
                            <Slider value={[localConfig.customization?.strokeWidth || 2]} onValueChange={([value]) => updateConfig({ customization: { ...localConfig.customization, strokeWidth: value } })} min={1} max={10} step={1} className="mt-2" />
                          </div>
                          <div className="flex items-center space-x-2"><Switch id="smooth" checked={localConfig.customization?.smooth || false} onCheckedChange={(checked) => updateConfig({ customization: { ...localConfig.customization, smooth: checked } })} /><Label htmlFor="smooth">Smooth Lines</Label></div>
                          <div className="flex items-center space-x-2"><Switch id="dots" checked={localConfig.customization?.dot !== false} onCheckedChange={(checked) => updateConfig({ customization: { ...localConfig.customization, dot: checked } })} /><Label htmlFor="dots">Show Dots</Label></div>
                        </>
                      )}
                      {localConfig.type === 'area' && (
                        <div>
                          <Label>Fill Opacity</Label>
                          <Slider value={[localConfig.customization?.fillOpacity || 0.6]} onValueChange={([value]) => updateConfig({ customization: { ...localConfig.customization, fillOpacity: value } })} min={0.1} max={1} step={0.1} className="mt-2" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Preview Tab: Displays the final chart */}
                <TabsContent value="preview" className="space-y-6">
                  <Card>
                    <CardHeader><CardTitle>Chart Preview</CardTitle></CardHeader>
                    <CardContent>
                      {localConfig.title && (<h3 className="text-lg font-semibold mb-4 text-center">{localConfig.title}</h3>)}
                      {renderChart()}
                    </CardContent>
                  </Card>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </div>
    );
  } catch(error) {
    logger.error('A critical error occurred during the render of the ChartEditor modal.', error);
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full flex flex-col items-center justify-center p-8">
          <h2 className="text-xl font-semibold text-red-700">Editor Crashed</h2>
          <p className="text-sm text-red-600 mt-2 mb-4">An unexpected error occurred. Please check the console for details.</p>
          <Button variant="destructive" onClick={onClose}>Close</Button>
        </div>
      </div>
    );
  }
}