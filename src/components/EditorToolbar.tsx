import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { 
  MousePointer2,
  Move,
  Type,
  Square,
  Circle,
  Triangle,
  ArrowRight,
  Star,
  Image,
  BarChart3,
  ZoomIn,
  ZoomOut,
  Copy,
  Clipboard,
  Undo,
  Redo,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  Palette,
  Minus,
  Plus,
  BringToFront,
  SendToBack
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import type{ EditorState } from '../types';

interface EditorToolbarProps {
  editorState: EditorState;
  onToolChange: (tool: EditorState['tool']) => void;
  onZoomChange: (zoom: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onCopy: () => void;
  onPaste: () => void;
  hasSelection: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onApplyFormatting: (property: string, value: any) => void;
  selectedElements: any[];
  onAddImageElement: (file: File) => void;
  onBringToFront?: () => void;
  onSendToBack?: () => void;
}

export function EditorToolbar({
  editorState,
  onToolChange,
  onZoomChange,
  onUndo,
  onRedo,
  onCopy,
  onPaste,
  hasSelection,
  canUndo,
  canRedo,
  onApplyFormatting,
  selectedElements,
  onAddImageElement,
  onBringToFront,
  onSendToBack
}: EditorToolbarProps) {
  // const tools = [
  //   { id: 'select' as const, icon: MousePointer2, label: 'Select' },
  //   { id: 'move' as const, icon: Move, label: 'Move' },
  //   { id: 'text' as const, icon: Type, label: 'Text' },
  //   { id: 'rectangle' as const, icon: Square, label: 'Rectangle' },
  //   { id: 'circle' as const, icon: Circle, label: 'Circle' },
  //   { id: 'triangle' as const, icon: Triangle, label: 'Triangle' },
  //   { id: 'arrow' as const, icon: ArrowRight, label: 'Arrow' },
  //   { id: 'star' as const, icon: Star, label: 'Star' },
  //   { id: 'image' as const, icon: Image, label: 'Image' },
  //   { id: 'chart' as const, icon: BarChart3, label: 'Chart' }
  // ];

  const zoomLevels = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

  // Get formatting state from selected text elements
  const getFormattingState = () => {
    const textElements = selectedElements.filter(el => el.type === 'text');
    if (textElements.length === 0) return {
      fontFamily: 'Inter, sans-serif',
      fontSize: 16,
      isBold: false,
      isItalic: false,
      isUnderline: false,
      textAlign: 'left',
      color: '#000000'
    };

    // If multiple elements selected, check if they have consistent values
    const firstElement = textElements[0];
    const allElementsHaveSameFont = textElements.every(el => 
      el.style.fontFamily === firstElement.style.fontFamily
    );
    const allElementsHaveSameSize = textElements.every(el => 
      el.style.fontSize === firstElement.style.fontSize
    );
    const allElementsHaveSameBold = textElements.every(el => 
      (el.style.fontWeight === 'bold' || el.style.fontWeight === '700') === 
      (firstElement.style.fontWeight === 'bold' || firstElement.style.fontWeight === '700')
    );
    const allElementsHaveSameItalic = textElements.every(el => 
      el.style.fontStyle === firstElement.style.fontStyle
    );
    const allElementsHaveSameUnderline = textElements.every(el => 
      el.style.textDecoration === firstElement.style.textDecoration
    );
    const allElementsHaveSameAlign = textElements.every(el => 
      el.style.textAlign === firstElement.style.textAlign
    );
    const allElementsHaveSameColor = textElements.every(el => 
      el.style.color === firstElement.style.color
    );

    return {
      isBold: allElementsHaveSameBold ? (firstElement.style.fontWeight === 'bold' || firstElement.style.fontWeight === '700') : false,
      isItalic: allElementsHaveSameItalic ? firstElement.style.fontStyle === 'italic' : false,
      isUnderline: allElementsHaveSameUnderline ? firstElement.style.textDecoration?.includes('underline') : false,
      textAlign: allElementsHaveSameAlign ? (firstElement.style.textAlign || 'left') : 'left',
      color: allElementsHaveSameColor ? (firstElement.style.color || '#000000') : '#000000',
      fontFamily: allElementsHaveSameFont ? (firstElement.style.fontFamily || 'Inter, sans-serif') : 'Inter, sans-serif',
      fontSize: allElementsHaveSameSize ? (firstElement.style.fontSize || 16) : 16,
      hasMultipleSelection: textElements.length > 1,
      mixedFontFamily: !allElementsHaveSameFont,
      mixedFontSize: !allElementsHaveSameSize
    };
  };

  const formatState = getFormattingState();

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onAddImageElement(file);
      // Clear the input so the same file can be uploaded again
      event.target.value = '';
    }
  };

  const toggleBold = () => {
    const newWeight = formatState.isBold ? 'normal' : 'bold';
    onApplyFormatting('fontWeight', newWeight);
  };

  const toggleItalic = () => {
    const newStyle = formatState.isItalic ? 'normal' : 'italic';
    onApplyFormatting('fontStyle', newStyle);
  };

  const toggleUnderline = () => {
    const newDecoration = formatState.isUnderline ? 'none' : 'underline';
    onApplyFormatting('textDecoration', newDecoration);
  };

  const setTextAlign = (align: 'left' | 'center' | 'right') => {
    onApplyFormatting('textAlign', align);
  };

  const setTextColor = (color: string) => {
    onApplyFormatting('color', color);
  };

  const setFontFamily = (fontFamily: string) => {
    onApplyFormatting('fontFamily', fontFamily);
  };

  const setFontSize = (fontSize: number) => {
    onApplyFormatting('fontSize', fontSize);
  };

  // Helper function to get font family display name
  const getFontDisplayName = (fontFamily: string) => {
    const fontMap: { [key: string]: string } = {
      'Inter, sans-serif': 'Inter',
      'Arial, sans-serif': 'Arial',
      'Helvetica, sans-serif': 'Helvetica',
      'Georgia, serif': 'Georgia',
      'Times New Roman, serif': 'Times New Roman',
      'Courier New, monospace': 'Courier New',
      'Verdana, sans-serif': 'Verdana',
      'Trebuchet MS, sans-serif': 'Trebuchet MS',
      'Playfair Display, serif': 'Playfair Display',
      'Roboto, sans-serif': 'Roboto',
      'Open Sans, sans-serif': 'Open Sans',
      'Montserrat, sans-serif': 'Montserrat'
    };
    return fontMap[fontFamily] || fontFamily.split(',')[0];
  };

  return (
    <div className="bg-white border-b border-gray-200">
      {/* Main Toolbar */}
      <div className="flex items-center justify-between p-2">
        {/* Left Section - Creation Tools */}
        <div className="flex items-center space-x-3">
          {/* Selection Tools */}
          <div className="flex items-center space-x-1">
            <span className="text-xs text-gray-500 uppercase font-medium px-2">Tools</span>
            <Button
              variant={editorState.tool === 'select' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onToolChange('select')}
              title="Select Tool"
            >
              <MousePointer2 className="w-4 h-4" />
            </Button>
            <Button
              variant={editorState.tool === 'move' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onToolChange('move')}
              title="Move Tool"
            >
              <Move className="w-4 h-4" />
            </Button>
          </div>

          <Separator orientation="vertical" className="h-6" />

          {/* Content Tools */}
          <div className="flex items-center space-x-1">
            <span className="text-xs text-gray-500 uppercase font-medium px-2">Insert</span>
            <Button
              variant={editorState.tool === 'text' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onToolChange('text')}
              title="Text Tool"
            >
              <Type className="w-4 h-4" />
            </Button>
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Button
                variant={editorState.tool === 'image' ? 'default' : 'ghost'}
                size="sm"
                className="pointer-events-none"
                title="Image Tool"
              >
                <Image className="w-4 h-4" />
              </Button>
            </div>
            <Button
              variant={editorState.tool === 'chart' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onToolChange('chart')}
              title="Chart Tool"
            >
              <BarChart3 className="w-4 h-4" />
            </Button>
          </div>

          <Separator orientation="vertical" className="h-6" />

          {/* Shape Tools */}
          <div className="flex items-center space-x-1">
            <span className="text-xs text-gray-500 uppercase font-medium px-2">Shapes</span>
            <Button
              variant={editorState.tool === 'rectangle' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onToolChange('rectangle')}
              title="Rectangle"
            >
              <Square className="w-4 h-4" />
            </Button>
            <Button
              variant={editorState.tool === 'circle' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onToolChange('circle')}
              title="Circle"
            >
              <Circle className="w-4 h-4" />
            </Button>
            <Button
              variant={editorState.tool === 'triangle' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onToolChange('triangle')}
              title="Triangle"
            >
              <Triangle className="w-4 h-4" />
            </Button>
            <Button
              variant={editorState.tool === 'arrow' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onToolChange('arrow')}
              title="Arrow"
            >
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant={editorState.tool === 'star' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onToolChange('star')}
              title="Star"
            >
              <Star className="w-4 h-4" />
            </Button>
          </div>

          <Separator orientation="vertical" className="h-6" />

          {/* Edit Actions */}
          <div className="flex items-center space-x-1">
            <span className="text-xs text-gray-500 uppercase font-medium px-2">Edit</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
            >
              <Undo className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
            >
              <Redo className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onCopy}
              disabled={!hasSelection}
              title="Copy selected elements (Ctrl+C)"
            >
              <Copy className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onPaste}
              disabled={editorState.clipboard.length === 0}
              title={`Paste (Ctrl+V)${editorState.clipboard.length > 0 ? ` - ${editorState.clipboard.length} item${editorState.clipboard.length === 1 ? '' : 's'}` : ''}`}
            >
              <Clipboard className="w-4 h-4" />
            </Button>
          </div>

          {/* Layer Management */}
          {hasSelection && onBringToFront && onSendToBack && (
            <>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center space-x-1">
                <span className="text-xs text-gray-500 uppercase font-medium px-2">Arrange</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onBringToFront}
                  title="Bring to front"
                >
                  <BringToFront className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onSendToBack}
                  title="Send to back"
                >
                  <SendToBack className="w-4 h-4" />
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Center Section - Zoom Controls */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-500 uppercase font-medium">View</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onZoomChange(Math.max(0.1, editorState.zoom - 0.25))}
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="min-w-16">
                {Math.round(editorState.zoom * 100)}%
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {zoomLevels.map((zoom) => (
                <DropdownMenuItem
                  key={zoom}
                  onClick={() => onZoomChange(zoom)}
                  className={editorState.zoom === zoom ? 'bg-accent' : ''}
                >
                  {Math.round(zoom * 100)}%
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onZoomChange(1)}>
                Fit to Window
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onZoomChange(Math.min(4, editorState.zoom + 0.25))}
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>

        {/* Right Section - Status Indicators */}
        <div className="flex items-center space-x-2">
          {editorState.gridEnabled && (
            <Badge variant="secondary" className="text-xs">
              Grid
            </Badge>
          )}
          {hasSelection && (
            <Badge variant="secondary" className="text-xs">
              {selectedElements.length} selected
            </Badge>
          )}
        </div>
      </div>

      {/* Typography Controls - Shows when text is selected */}
      {hasSelection && selectedElements.some(el => el.type === 'text') && (
        <div className="border-t border-gray-100 px-2 py-2">
          <div className="flex items-center space-x-3">
            <span className="text-xs text-gray-500 uppercase font-medium">Typography</span>
            
            {/* Font Family */}
            <div className="flex items-center space-x-2">
              <Select
                value={formatState.fontFamily}
                onValueChange={setFontFamily}
              >
                <SelectTrigger className="w-36 h-8 text-sm">
                  <SelectValue>
                    {formatState.mixedFontFamily ? (
                      <span className="text-gray-400 italic">Mixed fonts</span>
                    ) : (
                      getFontDisplayName(formatState.fontFamily)
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <div className="px-2 py-1 text-xs text-gray-500 uppercase font-medium border-b mb-1">
                    Sans Serif
                  </div>
                  <SelectItem value="Inter, sans-serif">Inter</SelectItem>
                  <SelectItem value="Arial, sans-serif">Arial</SelectItem>
                  <SelectItem value="Helvetica, sans-serif">Helvetica</SelectItem>
                  <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
                  <SelectItem value="Trebuchet MS, sans-serif">Trebuchet MS</SelectItem>
                  <SelectItem value="Roboto, sans-serif">Roboto</SelectItem>
                  <SelectItem value="Open Sans, sans-serif">Open Sans</SelectItem>
                  <SelectItem value="Montserrat, sans-serif">Montserrat</SelectItem>
                  
                  <div className="px-2 py-1 text-xs text-gray-500 uppercase font-medium border-b mt-2 mb-1">
                    Serif
                  </div>
                  <SelectItem value="Georgia, serif">Georgia</SelectItem>
                  <SelectItem value="Times New Roman, serif">Times New Roman</SelectItem>
                  <SelectItem value="Playfair Display, serif">Playfair Display</SelectItem>
                  
                  <div className="px-2 py-1 text-xs text-gray-500 uppercase font-medium border-b mt-2 mb-1">
                    Monospace
                  </div>
                  <SelectItem value="Courier New, monospace">Courier New</SelectItem>
                </SelectContent>
              </Select>

              {/* Font Size */}
              <div className="flex items-center space-x-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0"
                  onClick={() => setFontSize(Math.max(8, formatState.fontSize - 2))}
                  disabled={formatState.fontSize <= 8}
                >
                  <Minus className="w-3 h-3" />
                </Button>
                
                <Input
                  type="number"
                  min="8"
                  max="200"
                  className="w-14 h-8 text-center text-sm"
                  value={formatState.mixedFontSize ? '' : formatState.fontSize}
                  placeholder={formatState.mixedFontSize ? "Mixed" : undefined}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (!isNaN(value) && value >= 8 && value <= 200) {
                      setFontSize(value);
                    }
                  }}
                />
                
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0"
                  onClick={() => setFontSize(Math.min(200, formatState.fontSize + 2))}
                  disabled={formatState.fontSize >= 200}
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* Text Style */}
            <div className="flex items-center space-x-1">
              <Button 
                variant={formatState.isBold ? 'default' : 'ghost'} 
                size="sm"
                onClick={toggleBold}
                title="Bold (Ctrl+B)"
              >
                <Bold className="w-4 h-4" />
              </Button>
              <Button 
                variant={formatState.isItalic ? 'default' : 'ghost'} 
                size="sm"
                onClick={toggleItalic}
                title="Italic (Ctrl+I)"
              >
                <Italic className="w-4 h-4" />
              </Button>
              <Button 
                variant={formatState.isUnderline ? 'default' : 'ghost'} 
                size="sm"
                onClick={toggleUnderline}
                title="Underline (Ctrl+U)"
              >
                <Underline className="w-4 h-4" />
              </Button>
            </div>
            
            <Separator orientation="vertical" className="h-6" />
            
            {/* Text Alignment */}
            <div className="flex items-center space-x-1">
              <Button 
                variant={formatState.textAlign === 'left' ? 'default' : 'ghost'} 
                size="sm"
                onClick={() => setTextAlign('left')}
                title="Align Left"
              >
                <AlignLeft className="w-4 h-4" />
              </Button>
              <Button 
                variant={formatState.textAlign === 'center' ? 'default' : 'ghost'} 
                size="sm"
                onClick={() => setTextAlign('center')}
                title="Align Center"
              >
                <AlignCenter className="w-4 h-4" />
              </Button>
              <Button 
                variant={formatState.textAlign === 'right' ? 'default' : 'ghost'} 
                size="sm"
                onClick={() => setTextAlign('right')}
                title="Align Right"
              >
                <AlignRight className="w-4 h-4" />
              </Button>
            </div>
            
            <Separator orientation="vertical" className="h-6" />
            
            {/* Text Color */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" title="Text Color">
                  <Palette className="w-4 h-4" />
                  <div 
                    className="w-3 h-1 ml-1 rounded-sm border border-gray-300"
                    style={{ backgroundColor: formatState.color }}
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64">
                <div className="p-3">
                  <div className="text-sm font-medium mb-2">Text Color</div>
                  <div className="grid grid-cols-8 gap-1 mb-3">
                    {['#000000', '#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#64748b', '#374151', '#6b7280', '#9ca3af', '#d1d5db', '#e5e7eb', '#f3f4f6'].map((color) => (
                      <button
                        key={color}
                        className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                        style={{ backgroundColor: color }}
                        onClick={() => setTextColor(color)}
                        title={color}
                      />
                    ))}
                  </div>
                  <Separator className="my-2" />
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={formatState.color}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-8 h-6 rounded border"
                    />
                    <span className="text-sm">Custom Color</span>
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {formatState.hasMultipleSelection && (
              <Badge variant="outline" className="text-xs ml-2">
                {selectedElements.filter(el => el.type === 'text').length} text elements
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
}