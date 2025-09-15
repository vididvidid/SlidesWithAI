// SlideEditor.tsx with Logging and Error Handling

import { useState, useEffect } from 'react'; // Added useEffect
import { Button } from './ui/button';
import { 
  ArrowLeft, Play, Palette,  Eye, Edit3
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from './ui/dropdown-menu';
import type { SlideDeck, Template, Slide } from '../types';
import { SlideRenderer } from './SlideRenderer';
import { toast } from 'sonner'; // Assuming sonner for user feedback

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

interface SlideEditorProps {
  deck: SlideDeck;
  template: Template;
  templates: Template[];
  onBack: () => void;
  onUpdateSlide: (slideId: string, updates: Partial<Slide>) => void;
  onChangeTemplate: (templateId: string) => void;
  onPresent: () => void;
}

const ErrorFallback = ({ onBack }: { onBack: () => void }) => (
  <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
    <div className="text-center">
      <h1 className="text-xl font-bold text-red-600">A critical error occurred in the editor.</h1>
      <p className="text-muted-foreground mt-2">Please try refreshing the page or going back.</p>
      <Button onClick={onBack} variant="destructive" className="mt-4">
        Go Back
      </Button>
    </div>
  </div>
);

export function SlideEditor({ 
  deck, template, templates, onBack, onUpdateSlide, onChangeTemplate, onPresent 
}: SlideEditorProps) {
  try {
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const [isEditing, setIsEditing] = useState(false);

    // Data validation at the start
    if (!deck || !Array.isArray(deck.slides) || deck.slides.length === 0) {
      logger.error(new Error('Invalid deck data: slides array is empty or missing.'), 'SlideEditor');
      return <ErrorFallback onBack={onBack} />;
    }
    
    const currentSlide = deck.slides[currentSlideIndex];
    if (!currentSlide) {
      logger.error(new Error(`Invalid slide index: ${currentSlideIndex}. Resetting to 0.`), 'SlideEditor');
      setCurrentSlideIndex(0); // Attempt to self-heal
      return <ErrorFallback onBack={onBack} />;
    }

    // --- Safe Callback Wrappers ---
    const createSafeCallback = (callback: (...args: any[]) => void, name: string) => {
      return (...args: any[]) => {
        try {
          logger.info(`Executing callback: ${name}`, { args });
          callback(...args);
        } catch (err) {
          logger.error(err, `Callback execution failed: ${name}`);
          toast.error(`An error occurred during the "${name}" action.`);
        }
      };
    };
    
    const safeOnBack = createSafeCallback(onBack, 'onBack');
    const safeOnUpdateSlide = createSafeCallback(onUpdateSlide, 'onUpdateSlide');
    const safeOnChangeTemplate = createSafeCallback(onChangeTemplate, 'onChangeTemplate');
    const safeOnPresent = createSafeCallback(onPresent, 'onPresent');

    // --- Component Logic and Handlers ---
    useEffect(() => {
        logger.info('SlideEditor mounted or deck updated', { deckTitle: deck.title, slideCount: deck.slides.length });
    }, [deck.title, deck.slides.length]);

    const handleSlideUpdate = (field: keyof Slide, value: any) => {
      safeOnUpdateSlide(currentSlide.id, { [field]: value });
    };

    // const nextSlide = () => {
    //   if (currentSlideIndex < deck.slides.length - 1) {
    //     setCurrentSlideIndex(currentSlideIndex + 1);
    //   }
    // };

    // const prevSlide = () => {
    //   if (currentSlideIndex > 0) {
    //     setCurrentSlideIndex(currentSlideIndex - 1);
    //   }
    // };
    
    const toggleEditMode = () => {
        const newIsEditing = !isEditing;
        setIsEditing(newIsEditing);
        logger.info(`Toggled view mode`, { isEditing: newIsEditing });
    };

    // const handleExport = (format: string) => {
    //   try {
    //     logger.info(`Initiating export`, { format, deckId: deck.id });
    //     const exportUrl = `https://example.com/exports/${deck.id}.${format}`;
    //     window.open(exportUrl, '_blank');
    //     toast.success(`Exporting as ${format.toUpperCase()}...`);
    //   } catch (err) {
    //     logger.error(err, 'handleExport');
    //     toast.error(`Failed to export as ${format.toUpperCase()}.`);
    //   }
    // };

    // The JSX remains largely the same, but onClick handlers call the safe/wrapped functions.
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 flex-shrink-0">
            <div className="container mx-auto px-4 py-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" onClick={safeOnBack}>
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back
                        </Button>
                        {/* ... */}
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button variant="outline" onClick={toggleEditMode}>
                            {isEditing ? <Eye className="w-4 h-4 mr-2" /> : <Edit3 className="w-4 h-4 mr-2" />}
                            {isEditing ? 'Preview' : 'Edit'}
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline"><Palette className="w-4 h-4 mr-2" />{template.name}</Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            {templates.map((t) => (
                              <DropdownMenuItem key={t.id} onClick={() => safeOnChangeTemplate(t.id)}>
                                {t.name}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                        <Button onClick={safeOnPresent} className="bg-blue-600 hover:bg-blue-700">
                          <Play className="w-4 h-4 mr-2" />
                          Present
                        </Button>
                    </div>
                </div>
            </div>
        </header>

        {/* Main Content: Thumbnails and Editor */}
        <div className="flex flex-1 overflow-hidden">
            {/* Slide Thumbnails */}
            <div className="w-64 bg-white border-r overflow-y-auto flex-shrink-0">
                {/* ... The list of slides using deck.slides.map ... */}
            </div>
            {/* Main Editor */}
            <div className="flex-1 flex flex-col">
                <div className="flex-1 p-8 overflow-auto">
                    <SlideRenderer slide={currentSlide} template={template} isEditing={isEditing} onEdit={handleSlideUpdate} />
                </div>
                {/* ... Bottom Controls ... */}
            </div>
        </div>
      </div>
    );
  } catch (err) {
    logger.error(err, 'SlideEditor');
    return <ErrorFallback onBack={onBack} />;
  }
}