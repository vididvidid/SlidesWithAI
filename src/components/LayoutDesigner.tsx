import { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardHeader, CardContent } from './ui/card';
import { X, Save, Text, Image as ImageIcon, BarChart3 } from 'lucide-react';
import type { SlideElement } from '../types'; // Assuming this type is available

// A simple placeholder renderer for the designer canvas
const PlaceholderElement = ({ element }: { element: SlideElement }) => {
  const getIconAndLabel = () => {
    switch (element.description) {
      case 'title': return { Icon: Text, label: 'Title Placeholder' };
      case 'content': return { Icon: Text, label: 'Content Placeholder' };
      case 'image': return { Icon: ImageIcon, label: 'Image Placeholder' };
      case 'chart': return { Icon: BarChart3, label: 'Chart Placeholder' };
      default: return { Icon: Text, label: 'Placeholder' };
    }
  };
  const { Icon, label } = getIconAndLabel();
  
  return (
    <div
      style={{
        position: 'absolute',
        left: element.position.x,
        top: element.position.y,
        width: element.size.width,
        height: element.size.height,
        border: '2px dashed #9ca3af',
        backgroundColor: 'rgba(209, 213, 219, 0.3)',
      }}
      className="flex flex-col items-center justify-center text-gray-500 rounded-md p-2"
    >
      <Icon className="w-6 h-6 mb-2" />
      <span className="text-xs font-semibold text-center">{label}</span>
    </div>
  );
};


interface LayoutDesignerProps {
  onSaveLayout: (name: string, elements: SlideElement[]) => void;
  onCancel: () => void;
}

export function LayoutDesigner({ onSaveLayout, onCancel }: LayoutDesignerProps) {
  const [layoutName, setLayoutName] = useState('');
  const [elements, setElements] = useState<SlideElement[]>([]);
  const nextId = useRef(0);

  const addElement = (type: 'text' | 'image' | 'chart', description: 'title' | 'content' | 'image' | 'chart') => {
    const newElement: SlideElement = {
      id: `placeholder_${nextId.current++}`,
      type: type,
      description: description,
      position: { x: 50, y: 50 + (elements.length * 60) },
      size: type === 'text' && description === 'title' ? { width: 400, height: 60 } : { width: 300, height: 150 },
      zIndex: elements.length + 1,
      style: {}
    };
    setElements(prev => [...prev, newElement]);
  };

  const handleSave = () => {
    if (!layoutName.trim()) {
      alert('Please enter a name for your layout.');
      return;
    }
    if (elements.length === 0) {
      alert('Please add at least one placeholder element to the layout.');
      return;
    }
    onSaveLayout(layoutName, elements);
  };
  
  return (
    <div className="fixed inset-0 bg-white bg-opacity-80 backdrop-blur-sm z-50 flex items-center justify-center">
      <Card className="w-full max-w-5xl shadow-2xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="text-2xl font-bold">Create a New Layout</h2>
          <Button variant="ghost" size="icon" onClick={onCancel}><X className="w-5 h-5" /></Button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="md:col-span-1 space-y-4">
            <h3 className="font-semibold">1. Name Your Layout</h3>
            <Input
              placeholder="e.g., Two Columns with Image"
              value={layoutName}
              onChange={(e) => setLayoutName(e.target.value)}
            />
            <h3 className="font-semibold">2. Add Placeholders</h3>
            <div className="space-y-2">
              <Button className="w-full justify-start" variant="outline" onClick={() => addElement('text', 'title')}>
                <Text className="w-4 h-4 mr-2" /> Add Title Placeholder
              </Button>
              <Button className="w-full justify-start" variant="outline" onClick={() => addElement('text', 'content')}>
                <Text className="w-4 h-4 mr-2" /> Add Body Text Placeholder
              </Button>
               <Button className="w-full justify-start" variant="outline" onClick={() => addElement('image', 'image')}>
                <ImageIcon className="w-4 h-4 mr-2" /> Add Image Placeholder
              </Button>
               <Button className="w-full justify-start" variant="outline" onClick={() => addElement('chart', 'chart')}>
                <BarChart3 className="w-4 h-4 mr-2" /> Add Chart Placeholder
              </Button>
            </div>
             <div className="pt-4">
               <Button className="w-full" size="lg" onClick={handleSave}><Save className="w-4 h-4 mr-2"/> Save Layout</Button>
             </div>
          </div>

          {/* Canvas */}
          <div className="md:col-span-2">
            <div className="aspect-video bg-gray-100 border rounded-lg relative overflow-hidden">
                {elements.map(el => (
                   <PlaceholderElement key={el.id} element={el} />
                ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}