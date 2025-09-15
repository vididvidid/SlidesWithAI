// TemplateBuilder.tsx with Logging and Error Handling

import { useState, useEffect } from 'react'; 
import { Button } from './ui/button';
import { 
  ArrowLeft,  Save,  Download, Sparkles
} from 'lucide-react';
import type { Template } from '../types';
import { toast } from 'sonner';

// --- Logger Utility (Placeholder) ---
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

// --- Error Fallback Component ---
const ErrorFallback = ({ onBack }: { onBack: () => void }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
    <div className="text-center">
      <h1 className="text-xl font-bold text-red-600">A critical error occurred in the Template Builder.</h1>
      <p className="text-muted-foreground mt-2">Please try again or go back.</p>
      <Button onClick={onBack} variant="destructive" className="mt-4">
        Go Back
      </Button>
    </div>
  </div>
);
// --- End Error Fallback ---

interface TemplateBuilderProps {
  onBack: () => void;
  onSaveTemplate: (template: Template) => void;
  onNextStep: (template: Partial<Template>) => void;
  existingTemplate?: Template;
}

export function TemplateBuilder({ onBack, onSaveTemplate, onNextStep, existingTemplate }: TemplateBuilderProps) {
  try {
    const [template] = useState<Partial<Template>>(existingTemplate || {
      // ... default template structure
    });
    // const [previewMode, setPreviewMode] = useState(false);

    useEffect(() => {
        const mode = existingTemplate ? 'edit' : 'create';
        logger.info(`TemplateBuilder mounted in ${mode} mode.`, { templateName: existingTemplate?.name });
    }, [existingTemplate]);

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
    const safeOnSaveTemplate = createSafeCallback(onSaveTemplate, 'onSaveTemplate');
    const safeOnNextStep = createSafeCallback(onNextStep, 'onNextStep');

    // --- Robust Handlers ---
    // const handleColorChange = (colorKey: string, value: string) => {
    //   try {
    //     setTemplate(prev => ({
    //       ...prev,
    //       colors: { ...prev.colors!, [colorKey]: value }
    //     }));
    //   } catch(err) {
    //     logger.error(err, 'handleColorChange');
    //     toast.error('Could not update color.');
    //   }
    // };

    // const handleTypographyChange = (typographyKey: string, value: string) => {
    //     try {
    //         setTemplate(prev => ({
    //             ...prev,
    //             typography: { ...prev.typography!, [typographyKey]: value }
    //         }));
    //     } catch(err) {
    //         logger.error(err, 'handleTypographyChange');
    //         toast.error('Could not update font.');
    //     }
    // };

    const handleSave = () => {
      if (!template.name || !template.description) {
        toast.error('Please fill in the template name and description.');
        return;
      }
      try {
        const newTemplate: Template = {
            id: existingTemplate?.id || `template_${Date.now()}`,
            name: template.name, description: template.description,
            category: template.category || 'business',
            previewImage: template.previewImage || '',
            colors: template.colors!, typography: template.typography!
        };
        safeOnSaveTemplate(newTemplate);
        logger.info('Template save action triggered.', { id: newTemplate.id, name: newTemplate.name });
      } catch (err) {
        logger.error(err, 'handleSave');
        toast.error('An unexpected error occurred while saving.');
      }
    };
    
    const handleExport = () => {
        try {
            const jsonString = JSON.stringify(template, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${template.name?.replace(/\s+/g, '_') || 'template'}.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success('Template exported!');
            logger.info('Template exported as JSON.', { name: template.name });
        } catch (err) {
            logger.error(err, 'handleExport');
            toast.error('Failed to export template.');
        }
    };

    // const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    //     const file = event.target.files?.[0];
    //     if (!file || file.type !== 'application/json') return;
        
    //     const reader = new FileReader();
    //     reader.onload = (e) => {
    //         try {
    //             const text = e.target?.result as string;
    //             const importedTemplate = JSON.parse(text);
    //             // Basic validation of imported structure could be added here
    //             setTemplate(importedTemplate);
    //             toast.success('Template imported successfully!');
    //             logger.info('Template imported from file.', { fileName: file.name });
    //         } catch (error) {
    //             logger.error(error, 'handleImport - JSON.parse');
    //             toast.error('Invalid or corrupted template file.');
    //         }
    //     };
    //     reader.onerror = (err) => {
    //         logger.error(err, 'handleImport - reader.onerror');
    //         toast.error('Failed to read the selected file.');
    //     };
    //     reader.readAsText(file);
    // };

    // const getPreviewStyle = () => {
    //     try {
    //         if (template.colors?.background?.includes('gradient')) {
    //             return { background: template.colors.background };
    //         }
    //         return { backgroundColor: template.colors?.background || '#ffffff' };
    //     } catch (err) {
    //         logger.error(err, 'getPreviewStyle');
    //         return { backgroundColor: '#ffffff' };
    //     }
    // };

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                      <Button variant="ghost" onClick={safeOnBack}>
                          <ArrowLeft className="w-4 h-4 mr-2" />
                          Back
                      </Button>
                      {/* ... */}
                  </div>
                  <div className="flex items-center space-x-2">
                      {/* All buttons now use the robust handlers */}
                      <Button variant="outline" onClick={handleExport}>
                        <Download className="w-4 h-4 mr-2" />
                        Export
                      </Button>
                      <Button variant="outline" onClick={handleSave}>
                        <Save className="w-4 h-4 mr-2" />
                        Save
                      </Button>
                      <Button onClick={() => safeOnNextStep(template)}>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Next
                      </Button>
                  </div>
              </div>
          </div>
        </header>

        </div>
    );
  } catch (err) {
    logger.error(err, 'TemplateBuilder');
    return <ErrorFallback onBack={onBack} />;
  }
}