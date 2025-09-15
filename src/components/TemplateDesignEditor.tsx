import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card'; // Removed unused Card components
import { 
  ArrowLeft, Save, Eye
} from 'lucide-react'; // Removed unused icons
import { AdvancedSlideEditor } from './AdvancedSlideEditor';
import type { Template, SlideDeck, EditorState, SlideElement } from '../types';
import { toast } from 'sonner';

// --- Logger Utility (Placeholder) ---
// A simple utility for logging component lifecycle and events to the console.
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

// --- Error Fallback Component ---
// A simple UI to show when a critical error crashes the component.
const ErrorFallback = ({ onBack }: { onBack: () => void }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
    <div className="text-center">
      <h1 className="text-xl font-bold text-red-600">A critical error occurred in the Template Designer.</h1>
      <p className="text-muted-foreground mt-2">Please try again or go back.</p>
      <Button onClick={onBack} variant="destructive" className="mt-4">
        Go Back
      </Button>
    </div>
  </div>
);

interface TemplateDesignEditorProps {
  // Data State
  templateInProgress: Partial<Template>;
  deck: SlideDeck;
  template: Template;
  templates: Template[];
  currentSlideIndex: number;
  editorState: EditorState;

  // Navigation & Saving Callbacks
  onBack: () => void;
  onSaveTemplate: (template: Template) => void;

  // Slide Management Callbacks
  onSetCurrentSlide: (index: number) => void;
  onAddSlide: (afterIndex?: number) => void; // FIX: Made the index optional

  // Slide Element Management Callbacks
  onUpdateSlideElement: (slideId: string, elementId: string, updates: Partial<SlideElement>) => void; // FIX: Added slideId
  onAddSlideElement: (slideId: string, element: Omit<SlideElement, "id">) => string; // FIX: Expects an element object and returns a string ID
  onDeleteSlideElement: (slideId: string, elementId: string) => void;
  onAddImageElement: (file: File) => void; // FIX: Expects a File object for upload

  // Clipboard & Z-Index Callbacks
  onCopyElements: () => void;
  onPasteElements: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;

  // History (Undo/Redo) State and Callbacks
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;

  // Editor State Callback
  onUpdateEditorState: (updates: Partial<EditorState>) => void;
}

/**
 * TemplateDesignEditor is a high-level component for creating and modifying presentation templates.
 * It orchestrates the UI for editing template properties and uses AdvancedSlideEditor for slide-level modifications.
 */
export function TemplateDesignEditor({
  // All props are now correctly typed and destructured
  templateInProgress, deck, template, templates, currentSlideIndex, editorState, onBack,
  onSaveTemplate, onUpdateSlideElement, onAddSlideElement, onDeleteSlideElement, onSetCurrentSlide,
  onUpdateEditorState, onAddSlide, onCopyElements, onPasteElements, onAddImageElement, onUndo,
  onRedo, canUndo, canRedo, onBringToFront, onSendToBack
}: TemplateDesignEditorProps) {
  try {
    const [showPreview, setShowPreview] = useState(false);

    useEffect(() => {
      logger.info('TemplateDesignEditor mounted.', { templateName: templateInProgress.name });
    }, [templateInProgress.name]);

    // A higher-order function to wrap callbacks in try-catch blocks for safety.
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
    
    // Safely wrapped callbacks
    const safeOnBack = createSafeCallback(onBack, 'onBack');
    const safeOnSaveTemplate = createSafeCallback(onSaveTemplate, 'onSaveTemplate');

    // Toggles between the editing view and the preview grid.
    const togglePreview = () => {
      const newShowPreview = !showPreview;
      setShowPreview(newShowPreview);
      logger.info(`Toggled preview mode`, { isPreviewing: newShowPreview });
    };

    // Handles the save logic, ensuring the template object is complete before saving.
    const handleSave = () => {
      try {
        logger.info('Attempting to save the template design.');
        if (!templateInProgress.name) {
            logger.warn('Saving template with a missing name.');
            // FIX: Corrected toast.warn to toast.warning, which is the correct method name in 'sonner'.
            toast.warning('Template name is missing, using a default.');
        }

        const completeTemplate: Template = {
          id: templateInProgress.id || template.id || `template_${Date.now()}`,
          name: templateInProgress.name || 'Untitled Template',
          description: templateInProgress.description || 'No description provided',
          category: templateInProgress.category || 'business',
          previewImage: templateInProgress.previewImage || '',
          colors: templateInProgress.colors || template.colors,
          typography: templateInProgress.typography || template.typography
        };

        safeOnSaveTemplate(completeTemplate);
        toast.success('Template saved successfully!');
      } catch (err) {
        logger.error(err, 'handleSave');
        toast.error('An unexpected error occurred while saving the template.');
      }
    };

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header with navigation and primary actions */}
        <header className="bg-white border-b sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3">
              <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                      <Button variant="ghost" onClick={safeOnBack} size="sm">
                          <ArrowLeft className="w-4 h-4 mr-2" /> Back
                      </Button>
                  </div>
                  <div className="flex items-center space-x-2">
                      <Button variant={showPreview ? 'default' : 'outline'} onClick={togglePreview} size="sm">
                          <Eye className="w-4 h-4 mr-2" /> {showPreview ? 'Edit' : 'Preview'}
                      </Button>
                      <Button onClick={handleSave} size="sm">
                          <Save className="w-4 h-4 mr-2" /> Save Template
                      </Button>
                  </div>
              </div>
          </div>
        </header>

        {showPreview ? (
          // Template Preview Mode: Displays a grid of slides for a high-level view.
          <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(deck.slides || []).map((slide) => (
                <Card key={slide.id}>
                  <CardContent className="p-0">
                    <div className="aspect-video" style={{ backgroundColor: templateInProgress.colors?.background ?? '#FFFFFF' }}>
                      {/* Scaled-down renderer for preview */}
                      <div className="relative w-full h-full scale-50 origin-top-left transform">
                        {(slide.elements ?? []).map((element) => (
                          <div
                            key={element.id}
                            className="absolute border border-dashed border-gray-300" // Added border for visibility
                            style={{
                              left: `${(element.position?.x ?? 0)}%`,
                              top: `${(element.position?.y ?? 0)}%`,
                              width: `${(element.size?.width ?? 0)}%`,
                              height: `${(element.size?.height ?? 0)}%`,
                              backgroundColor: element.style?.backgroundColor ?? 'rgba(0,0,0,0.1)'
                            }}
                          >
                            {/* A simple placeholder showing element type */}
                            <span className="text-xs text-gray-500 p-1">{element.type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          // Design Mode: Renders the AdvancedSlideEditor to allow detailed slide editing.
          <div className="relative">
            <AdvancedSlideEditor
              // Pass all necessary state and handlers down to the editor
              deck={deck}
              template={template}
              templates={templates}
              currentSlideIndex={currentSlideIndex}
              editorState={editorState}
              onBack={onBack}
              onUpdateSlideElement={onUpdateSlideElement}
              onAddSlideElement={onAddSlideElement}
              onDeleteSlideElement={onDeleteSlideElement}
              onChangeTemplate={() => toast.info('Changing base template is disabled in design mode.')}
              onPresent={togglePreview}
              onSetCurrentSlide={onSetCurrentSlide}
              onUpdateEditorState={onUpdateEditorState}
              onAddSlide={onAddSlide}
              onCopyElements={onCopyElements}
              onPasteElements={onPasteElements}
              onAddImageElement={onAddImageElement}
              onUndo={onUndo}
              onRedo={onRedo}
              canUndo={canUndo}
              canRedo={canRedo}
              onBringToFront={onBringToFront}
              onSendToBack={onSendToBack}
              // FIX: Added a placeholder for the missing required prop `onExportJSON`
              onExportJSON={() => toast.info('JSON export is not available in template design mode.')}
              isTemplateMode={true}
            />
          </div>
        )}
      </div>
    );
  } catch (err) {
    // Top-level error boundary for the entire component
    logger.error(err, 'TemplateDesignEditor');
    // The onBack prop might not be available if the error happens during initial render,
    // so provide a safe fallback.
    const safeOnBack = typeof onBack === 'function' ? onBack : () => window.history.back();
    return <ErrorFallback onBack={safeOnBack} />;
  }
}