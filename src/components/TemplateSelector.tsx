// src/components/TemplateSelector.tsx

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Textarea } from './ui/textarea';
import { ArrowLeft, Sparkles, Zap } from 'lucide-react';
import type { Template } from '../types'; 
// FIX 1 of 2: Import predefinedLayouts to access the layout data.
import { LayoutPreview, predefinedLayouts } from './LayoutPreviews';

// --- Logger Utility for Standardized Console Output ---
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

interface TemplateSelectorProps {
  templates: Template[];
  onBack: () => void;
  onStartWizard: (prompt: string, template: Template | null) => void;
}

export function TemplateSelector({ templates, onBack, onStartWizard }: TemplateSelectorProps) {
  const logger = createLogger('TemplateSelector');

  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [prompt, setPrompt] = useState('');

  // Log component lifecycle
  useEffect(() => {
    logger.info('Component Mounted.');
    return () => {
      logger.info('Component Unmounted.');
    };
  }, []);

  // --- Event Handlers with Logging and Error Handling ---

  const handleStart = () => {
    try {
      logger.log("'Create Outline' button clicked.");
      if (prompt.trim()) {
        logger.info('Calling onStartWizard prop.', { prompt, selectedTemplate });
        onStartWizard(prompt, selectedTemplate);
      } else {
        logger.warn('Create Outline clicked but prompt is empty.');
      }
    } catch (error) {
      logger.error('Error in handleStart.', error, { prompt, selectedTemplate });
    }
  };

  const handlePromptChange = (newPrompt: string) => {
    try {
      logger.log('Prompt changed.', { newPrompt });
      setPrompt(newPrompt);
    } catch (error) {
      logger.error('Error handling prompt change.', error);
    }
  };

  const handleExamplePromptClick = (examplePrompt: string) => {
    try {
      logger.log('Example prompt clicked.', { examplePrompt });
      setPrompt(examplePrompt);
    } catch (error) {
      logger.error('Error setting example prompt.', error, { examplePrompt });
    }
  }

  const handleTemplateSelect = (template: Template) => {
    try {
      setSelectedTemplate(currentTemplate => {
        const newTemplate = currentTemplate?.id === template.id ? null : template;
        if (newTemplate) {
          logger.log('Template selected.', { templateName: newTemplate.name, templateId: newTemplate.id });
        } else {
          logger.log('Template deselected.');
        }
        return newTemplate;
      });
    } catch (error) {
      logger.error('Error handling template selection.', error, { template });
    }
  };

  // --- Render Logic ---

  const examplePrompts = [
    'Create a startup pitch deck for a sustainable fashion company',
    'Quarterly business review presentation for Q4 2024',
    'Product strategy presentation for AI-powered productivity app',
  ];

  console.group(`[TemplateSelector] Render Pass at ${new Date().toISOString()}`);
  logger.log('Current props:', { templates, onBack, onStartWizard });
  logger.log('Current state:', { prompt, selectedTemplate });

  try {
    const mainContent = (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
              <h1 className="text-xl font-bold">Create New Presentation</h1>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-4">What would you like to create?</h2>
              <p className="text-lg text-muted-foreground">
                Describe your presentation and our AI assistant will help you build it step-by-step.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column: Prompt */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center"><Zap className="w-5 h-5 mr-2 text-blue-600" />1. Describe Your Presentation</CardTitle>
                    <CardDescription>Be specific about the topic, audience, and key points.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder="e.g., A pitch deck for an AI-powered meal planning app that reduces food waste."
                      value={prompt}
                      onChange={(e) => handlePromptChange(e.target.value)}
                      rows={6}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle className="text-sm">Example Prompts</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    {examplePrompts.map((p, i) => (
                      <button key={i} onClick={() => handleExamplePromptClick(p)} className="text-left text-sm p-3 rounded-lg bg-gray-50 hover:bg-gray-100 w-full">
                        {p}
                      </button>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column: Template & Generate Button */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>2. Choose a Template (Optional)</CardTitle>
                    <CardDescription>Select a design style. If you don't choose one, a default style will be used.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {templates.map((template) => (
                        <div
                          key={template.id}
                          className={`cursor-pointer rounded-lg border-2 transition-all ${selectedTemplate?.id === template.id ? 'border-blue-500' : 'border-gray-200 hover:border-gray-300'}`}
                          onClick={() => handleTemplateSelect(template)}
                        >
                          {/* FIX 2 of 2: Passed the 'elements' prop instead of the incorrect 'type' prop. */}
                          <div className="aspect-video bg-gray-100 rounded-t-md p-2">
                            <LayoutPreview elements={predefinedLayouts.title.elements} />
                          </div>
                          <div className="p-3"><h3 className="font-medium text-sm">{template.name}</h3></div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                <Button onClick={handleStart} disabled={!prompt.trim()} className="w-full h-12 text-lg">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Create Outline
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
    console.groupEnd();
    return mainContent;
  } catch (error) {
    logger.error('A critical error occurred during the render of TemplateSelector.', error);
    console.groupEnd();

    // Fallback UI in case of a major render error
    return (
      <div className="h-screen bg-red-50 flex items-center justify-center text-center p-8">
        <div>
          <h1 className="text-2xl font-bold text-red-700 mb-4">Error Loading Page</h1>
          <p className="text-red-600 mb-6">Something went wrong. Please try refreshing the page or go back.</p>
          <Button variant="destructive" onClick={onBack}>Go Back</Button>
        </div>
      </div>
    );
  }
}