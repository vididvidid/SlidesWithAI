import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { 
  ArrowLeft,
  Copy,
  Download,
  Upload,
  Check,
  AlertCircle,
  Code,
  FileText,
  Eye,
  Edit
} from 'lucide-react';
import type { SlideDeck } from '../types';
import { toast } from 'sonner';

interface JSONViewerProps {
  deck: SlideDeck;
  onBack: () => void;
  onUpdateDeck: (deck: SlideDeck) => void;
}

export function JSONViewer({ deck, onBack, onUpdateDeck }: JSONViewerProps) {
  const [jsonText, setJsonText] = useState(() => JSON.stringify(deck, null, 2));
  const [isEditing, setIsEditing] = useState(false);
  const [isValid, setIsValid] = useState(true);
  const [error, setError] = useState('');

  const validateJSON = (text: string) => {
    try {
      const parsed = JSON.parse(text);
      if (!parsed.id || !parsed.title || !Array.isArray(parsed.slides)) {
        throw new Error('Invalid deck structure');
      }
      setIsValid(true);
      setError('');
      return true;
    } catch (e) {
      setIsValid(false);
      setError(e instanceof Error ? e.message : 'Invalid JSON');
      return false;
    }
  };

  const handleJSONChange = (text: string) => {
    setJsonText(text);
    validateJSON(text);
  };

  const handleSave = () => {
    if (validateJSON(jsonText)) {
      try {
        const updatedDeck = JSON.parse(jsonText);
        onUpdateDeck(updatedDeck);
        setIsEditing(false);
        toast.success('Deck updated successfully!');
      } catch (e) {
        toast.error('Failed to update deck');
      }
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      toast.success('JSON copied to clipboard!');
    } catch (e) {
      toast.error('Failed to copy JSON');
    }
  };

  const handleExport = () => {
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deck.title.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('JSON file downloaded!');
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/json') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          setJsonText(text);
          validateJSON(text);
        }
      };
      reader.readAsText(file);
    }
  };

  const deckStats = {
    slides: deck.slides.length,
    elements: deck.slides.reduce((total, slide) => total + (slide.elements?.length || 0), 0),
    textElements: deck.slides.reduce((total, slide) => 
      total + (slide.elements?.filter(el => el.type === 'text').length || 0), 0),
    imageElements: deck.slides.reduce((total, slide) => 
      total + (slide.elements?.filter(el => el.type === 'image').length || 0), 0),
    shapeElements: deck.slides.reduce((total, slide) => 
      total + (slide.elements?.filter(el => el.type === 'shape').length || 0), 0)
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Editor
              </Button>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Code className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">JSON Editor</h1>
                  <p className="text-sm text-muted-foreground">{deck.title}</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant={isEditing ? 'default' : 'outline'}
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? <Eye className="w-4 h-4 mr-2" /> : <Edit className="w-4 h-4 mr-2" />}
                {isEditing ? 'View Mode' : 'Edit Mode'}
              </Button>
              
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
                id="json-import"
              />
              <Button variant="outline" onClick={() => document.getElementById('json-import')?.click()}>
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
              
              <Button variant="outline" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Stats Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Deck Statistics
                </CardTitle>
                <CardDescription>
                  Overview of your presentation data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Slides</span>
                  <Badge variant="secondary">{deckStats.slides}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Total Elements</span>
                  <Badge variant="secondary">{deckStats.elements}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Text Elements</span>
                  <Badge variant="outline">{deckStats.textElements}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Images</span>
                  <Badge variant="outline">{deckStats.imageElements}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Shapes</span>
                  <Badge variant="outline">{deckStats.shapeElements}</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Validation Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  {isValid ? (
                    <>
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-sm text-green-600 font-medium">Valid JSON</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <span className="text-sm text-red-600 font-medium">Invalid JSON</span>
                    </>
                  )}
                </div>
                {error && (
                  <p className="text-xs text-red-600 mt-2">{error}</p>
                )}
              </CardContent>
            </Card>

            {isEditing && (
              <div className="space-y-2">
                <Button
                  onClick={handleSave}
                  disabled={!isValid}
                  className="w-full"
                >
                  Save Changes
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setJsonText(JSON.stringify(deck, null, 2));
                    setIsEditing(false);
                  }}
                  className="w-full"
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>

          {/* JSON Editor */}
          <div className="lg:col-span-3">
            <Card className="h-[calc(100vh-200px)]">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>JSON Data Structure</CardTitle>
                    <CardDescription>
                      {isEditing ? 'Edit the JSON structure directly' : 'View the current deck data'}
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="h-full flex flex-col">
                {isEditing ? (
                  <Textarea
                    value={jsonText}
                    onChange={(e) => handleJSONChange(e.target.value)}
                    className={`flex-1 font-mono text-sm resize-none ${
                      !isValid ? 'border-red-300 focus:border-red-500' : ''
                    }`}
                    placeholder="Enter valid JSON..."
                  />
                ) : (
                  <div className="flex-1 overflow-auto">
                    <pre className="text-sm font-mono whitespace-pre-wrap break-words p-4 bg-gray-50 rounded-lg">
                      {JSON.stringify(deck, null, 2)}
                    </pre>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Documentation */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>JSON Structure Documentation</CardTitle>
            <CardDescription>
              Understanding the slide deck data format
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-2">Deck Properties</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li><code>id</code> - Unique deck identifier</li>
                  <li><code>title</code> - Deck title</li>
                  <li><code>slides</code> - Array of slide objects</li>
                  <li><code>templateId</code> - Applied template ID</li>
                  <li><code>createdAt</code> - Creation timestamp</li>
                  <li><code>updatedAt</code> - Last update timestamp</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Element Properties</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li><code>type</code> - Element type (text, image, shape)</li>
                  <li><code>position</code> - X,Y coordinates</li>
                  <li><code>size</code> - Width and height</li>
                  <li><code>style</code> - Visual styling properties</li>
                  <li><code>content</code> - Text content (for text elements)</li>
                  <li><code>zIndex</code> - Layer order</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}