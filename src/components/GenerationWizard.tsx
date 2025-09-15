// src/components/GenerationWizard.tsx

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader } from './ui/card';
import { Progress } from './ui/progress';
import { Loader2, Sparkles, Trash2, ArrowLeft, Plus } from 'lucide-react';
import { LayoutPreview, predefinedLayouts } from './LayoutPreviews';
import type { GenerationState, GenerationOutline, LayoutType, SlideElement } from '../types';
import { LayoutDesigner } from './LayoutDesigner';

const createLogger = (componentName: string) => ({
  info: (message: string, data?: any) => console.info(`[${componentName}] INFO: ${message}`, data !== undefined ? data : ''),
  warn: (message: string, data?: any) => console.warn(`[${componentName}] WARN: ${message}`, data !== undefined ? data : ''),
  error: (message: string, error: any, context?: any) => {
    console.error(`--- [${componentName}] CRITICAL ERROR ---`);
    console.error(`Message: ${message}`);
    console.error('Error Object:', error);
    if (context) {
      console.error('Context:', context);
    }
    console.error(`------------------------------------`);
  },
  log: (message: string, data?: any) => console.log(`[${componentName}] LOG: ${message}`, data !== undefined ? data : ''),
});


interface GenerationWizardProps {
  generationState?: GenerationState;
  onUpdateOutline: (outline: GenerationOutline) => void;
  onConfirmLayouts: (layouts: { [slideIndex: number]: LayoutType }) => void;
  onCancel: () => void;
  customLayouts: Array<{ id: string, name: string, elements: SlideElement[] }>;
  onSaveCustomLayout: (name: string, elements: SlideElement[]) => void;
  onDeleteCustomLayout: (id: string) => void;
}

export function GenerationWizard({ 
  generationState, 
  onUpdateOutline, 
  onConfirmLayouts, 
  onCancel,
  customLayouts = [],
  onSaveCustomLayout,
  onDeleteCustomLayout
}: GenerationWizardProps) {
  const logger = createLogger('GenerationWizard');

  useEffect(() => {
    logger.info('Component Mounted or Updated.', { currentStep: generationState?.step });
    return () => {
      logger.info('Component Unmounted.');
    };
  }, [generationState]);

  console.group(`[GenerationWizard] Render Pass at ${new Date().toISOString()}`);
  logger.log('Current props received:', { generationState, onUpdateOutline, onConfirmLayouts, onCancel });

  try {
    if (!generationState) {
      logger.warn('Received null or undefined generationState. Rendering nothing.');
      console.groupEnd();
      return null;
    }

    const { step, outline, errorMessage } = generationState;
    logger.info(`Rendering for step: "${step}"`);

    let content;
    switch (step) {
      case 'prompt':
      case 'generating':
        content = <LoadingView isGenerating={step === 'generating'} />;
        break;
      
      case 'error':
        content = <ErrorView message={errorMessage} onBack={onCancel} />;
        break;
      
      case 'outline':
        if (outline) {
          content = <OutlineReview initialOutline={outline} onNext={onUpdateOutline} onBack={onCancel} />;
        } else {
          logger.error('Outline step reached but "outline" data is missing.', null, { generationState });
          content = <ErrorView message="Cannot display outline. The required data is missing." onBack={onCancel} />;
        }
        break;

      case 'layout':
        if (outline) {
                content = <LayoutSelection 
                 outline={outline} 
                 onConfirm={onConfirmLayouts} 
                 customLayouts={customLayouts}
                 onSaveCustomLayout={onSaveCustomLayout}
                 onDeleteCustomLayout={onDeleteCustomLayout}
              />;
        } else {
          logger.error('Layout step reached but "outline" data is missing.', null, { generationState });
          content = <ErrorView message="Cannot display layout selection. The required data is missing." onBack={onCancel} />;
        }
        break;
        
      default:
        logger.warn('Encountered an unknown step value.', { step });
        content = null;
    }

    console.groupEnd();
    return content;

  } catch (error) {
    logger.error('A critical error occurred during the render logic.', error, { generationState });
    console.groupEnd();
    return <ErrorView message={error instanceof Error ? error.message : 'A critical rendering error occurred.'} onBack={onCancel} />;
  }
}

// --- Sub-components with their own dedicated logging ---

const LoadingView = ({ isGenerating }: { isGenerating: boolean }) => {
  const logger = createLogger('LoadingView');
  logger.info('Rendering...', { isGenerating });
  return (
    <div className="fixed inset-0 bg-white bg-opacity-80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="text-center max-w-md mx-auto p-4">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-6" />
        <h2 className="text-2xl font-bold mb-4">
          {isGenerating ? 'Assembling Your Presentation' : 'Generating Outline...'}
        </h2>
        <p className="text-muted-foreground mb-6">
          {isGenerating ? 'Our AI is writing the content for each slide. This is the final step!' : 'Our AI is analyzing your request and planning the slide structure...'}
        </p>
        <Progress value={isGenerating ? 75 : 30} className="w-full" />
      </div>
    </div>
  );
};

const ErrorView = ({ message = 'An unknown error occurred.', onBack }: { message?: string, onBack: () => void }) => {
    const logger = createLogger('ErrorView');
    logger.info('Rendering error message.', { message });
    return (
        <div className="fixed inset-0 bg-white flex items-center justify-center text-center z-50 p-4">
            <div>
                <h2 className="text-2xl font-bold text-red-600 mb-4">Generation Failed</h2>
                <p className="text-muted-foreground mb-6 max-w-md">{message}</p>
                <Button onClick={onBack}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Start
                </Button>
            </div>
        </div>
    );
};

function OutlineReview({ initialOutline, onNext, onBack }: { initialOutline: GenerationOutline; onNext: (outline: GenerationOutline) => void; onBack: () => void; }) {
  const logger = createLogger('OutlineReview');
  const [outline, setOutline] = useState(initialOutline);
  
  logger.info('Rendering component with props:', { initialOutline });

  const handleHeadingChange = (index: number, newText: string) => {
    try {
      logger.log(`Handling heading change at index ${index}.`, { newText });
      const newHeadings = [...outline.headings];
      newHeadings[index] = newText;
      const newOutline = { ...outline, headings: newHeadings };
      setOutline(newOutline);
      logger.info('State updated for outline.', { newOutline });
    } catch (error) {
      logger.error('Failed to handle heading change.', error, { index, newText });
    }
  };

  const addHeading = (index: number) => {
    try {
      logger.log(`Adding new heading after index ${index}.`);
      const newHeadings = [...outline.headings];
      newHeadings.splice(index + 1, 0, "New Slide Topic");
      const newOutline = { ...outline, headings: newHeadings };
      setOutline(newOutline);
      logger.info('State updated for outline.', { newOutline });
    } catch (error) {
      logger.error('Failed to add a new heading.', error, { index });
    }
  }

  const deleteHeading = (index: number) => {
    try {
      logger.log(`Deleting heading at index ${index}.`);
      const newHeadings = outline.headings.filter((_, i) => i !== index);
      const newOutline = { ...outline, headings: newHeadings };
      setOutline(newOutline);
      logger.info('State updated for outline.', { newOutline });
    } catch (error) {
      logger.error('Failed to delete a heading.', error, { index });
    }
  }
  
  const handleNext = () => {
    logger.info('"Next" button clicked. Calling onNext prop with current outline.');
    onNext(outline);
  };

  return (
    <div className="fixed inset-0 bg-gray-50 py-12 overflow-y-auto z-40">
        <div className="container max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-2">Review Your Presentation Outline</h2>
            <p className="text-muted-foreground text-center mb-8">Edit, add, or remove slide topics below. This will be the structure of your presentation.</p>
            <Card>
                <CardContent className="p-6 space-y-3">
                    {outline.headings.map((heading, index) => (
                        <div key={index} className="flex items-center gap-2 group">
                            <span className="text-muted-foreground font-semibold">{index + 1}.</span>
                            <Input value={heading} onChange={(e) => handleHeadingChange(index, e.target.value)} className="flex-grow" />
                            <Button variant="ghost" size="icon" onClick={() => addHeading(index)} className="opacity-0 group-hover:opacity-100"><Plus className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => deleteHeading(index)} disabled={outline.headings.length <= 1} className="opacity-0 group-hover:opacity-100"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                    ))}
                </CardContent>
            </Card>
            <div className="mt-8 flex justify-between items-center">
                <Button variant="ghost" onClick={onBack}><ArrowLeft className="w-4 h-4 mr-2" /> Back</Button>
                <Button onClick={handleNext}>Next: Choose Layouts</Button>
            </div>
        </div>
    </div>
  );
}

function LayoutSelection({
  outline, 
  onConfirm,
  customLayouts,
  onSaveCustomLayout,
  onDeleteCustomLayout
}: {
  outline: GenerationOutline;
  onConfirm: (layouts: { [slideIndex: number]: LayoutType }) => void;
  customLayouts: Array<{ id: string, name: string, elements: SlideElement[] }>;
  onSaveCustomLayout: (name: string, elements: SlideElement[]) => void;
  onDeleteCustomLayout: (id: string) => void;
}) {
  const [selectedLayouts, setSelectedLayouts] = useState<{ [slideIndex: number]: { name: string, elements: SlideElement[] } }>({});
  const [isDesigning, setIsDesigning] = useState(false);
  
  useEffect(() => {
    // Set initial default layouts
    const defaults = outline.headings.reduce((acc, _, index) => {
      const defaultLayoutKey = index === 0 ? 'title' : 'title_content';
      acc[index] = predefinedLayouts[defaultLayoutKey];
      return acc;
    }, {} as { [slideIndex: number]: { name: string, elements: SlideElement[] } });
    setSelectedLayouts(defaults);
  }, [outline]);

  const handleSelectLayout = (slideIndex: number, layout: { name: string, elements: SlideElement[] }) => {
    setSelectedLayouts(prev => ({ ...prev, [slideIndex]: layout }));
  };

  const handleSaveLayout = (name: string, elements: SlideElement[]) => {
    onSaveCustomLayout(name, elements);
    setIsDesigning(false); // Close the designer after saving
  };
  
  const handleConfirm = () => {
    const finalLayouts: { [slideIndex: number]: LayoutType } = {};

    // Create a reverse map to easily find the key (e.g., 'title_content') from the name (e.g., 'Title & Content')
    const layoutNameMap = new Map<string, LayoutType>();
    for (const key in predefinedLayouts) {
        layoutNameMap.set(predefinedLayouts[key as LayoutType].name, key as LayoutType);
    }

    for (const slideIndex in selectedLayouts) {
        const layoutName = selectedLayouts[slideIndex].name;
        const layoutKey = layoutNameMap.get(layoutName);

        if (layoutKey) {
            finalLayouts[slideIndex] = layoutKey;
        } else {
            // Default to 'title_content' for any custom layouts, as the generation API expects a known type.
            console.warn(`Custom or unknown layout "${layoutName}" used for slide ${slideIndex}. Defaulting to 'title_content' for content generation.`);
            finalLayouts[slideIndex] = 'title_content';
        }
    }
    onConfirm(finalLayouts);
  };

  if (isDesigning) {
    return <LayoutDesigner onSaveLayout={handleSaveLayout} onCancel={() => setIsDesigning(false)} />;
  }

  return (
    <div className="fixed inset-0 bg-gray-50 py-12 overflow-y-auto z-40">
      <div className="container max-w-5xl mx-auto">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold">Choose a Layout for Each Slide</h2>
            <p className="text-muted-foreground">Select a visual structure for each of your topics, or create your own.</p>
        </div>
        
        <Card className="mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <h3 className="text-xl font-bold">Your Custom Layouts</h3>
            <Button onClick={() => setIsDesigning(true)}><Plus className="w-4 h-4 mr-2" /> Create New Layout</Button>
          </CardHeader>
          <CardContent>
            {customLayouts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {customLayouts.map(layout => (
                  <div key={layout.id} className="text-center group relative">
                    <div onClick={() => console.log('This would select this layout for a slide')} className="cursor-pointer">
                      <div className="aspect-video rounded-lg p-1 border-2 border-transparent bg-purple-50">
                        <LayoutPreview elements={layout.elements} />
                      </div>
                      <span className="text-xs font-medium text-muted-foreground mt-1 block">{layout.name}</span>
                    </div>
                    <Button variant="destructive" size="icon" className="absolute top-0 right-0 h-5 w-5 opacity-0 group-hover:opacity-100" onClick={() => onDeleteCustomLayout(layout.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">You haven't created any custom layouts yet. Click "Create New Layout" to start.</p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-8">
          {outline.headings.map((heading, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">{index + 1}. {heading}</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {(Object.values(predefinedLayouts)).map(layout => (
                    <div key={layout.name} onClick={() => handleSelectLayout(index, layout)} className="cursor-pointer text-center">
                      <div className={`aspect-video rounded-lg p-1 border-2 transition-all ${selectedLayouts[index]?.name === layout.name ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <LayoutPreview elements={layout.elements} />
                      </div>
                      <span className="text-xs font-medium text-muted-foreground mt-1 block capitalize">{layout.name.replace(/_/g, ' ')}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-8 flex justify-end items-center">
          <Button onClick={handleConfirm} size="lg">
            <Sparkles className="w-5 h-5 mr-2" />
            Generate Presentation
          </Button>
        </div>
      </div>
    </div>
  );
}