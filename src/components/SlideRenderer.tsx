// SlideRenderer.tsx with Logging and Error Handling

import { motion } from 'framer-motion';
import type { Slide, Template } from '../types';
import { SlideElementRenderer } from './SlideElementRenderer';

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

// --- Error Fallback Component ---
const ErrorFallback = ({ message = "Could not render slide due to an error." }: { message?: string }) => (
  <div className="w-full h-full rounded-lg shadow-lg bg-red-100 border border-red-300 flex items-center justify-center p-4">
    <div className="text-center">
      <p className="text-red-700 font-medium">Render Error</p>
      <p className="text-red-600 text-sm mt-1">{message}</p>
    </div>
  </div>
);
// --- End Error Fallback ---

interface SlideRendererProps {
  slide: Slide;
  template: Template;
  isEditing: boolean;
  onEdit?: (field: keyof Slide, value: string) => void;
}

export function SlideRenderer({ slide, template, isEditing, onEdit }: SlideRendererProps) {
  try {
    // --- Prop Validation ---
    if (!slide || !template) {
      logger.error(new Error('Missing slide or template prop.'), 'SlideRenderer');
      return <ErrorFallback message="Missing slide or template data." />;
    }

    const getBackgroundStyle = () => {
      try {
        if (template.colors.background.includes('gradient')) {
          return { background: template.colors.background };
        }
        return { backgroundColor: template.colors.background };
      } catch (err) {
        logger.error(err, 'getBackgroundStyle');
        return { backgroundColor: '#F3F4F6' }; // Return a safe, neutral background
      }
    };

    const commonStyles = {
      color: template.colors.text,
      fontFamily: template.typography.heading
    };

    const renderContent = () => {
      try {
        // Modern rendering path using the 'elements' array
        if (slide.elements && slide.elements.length > 0) {
          logger.info('Rendering slide with elements array', { slideId: slide.id, elementCount: slide.elements.length });
          return (
            <div className="relative w-full h-full">
              {slide.elements.map((element) => (
                <SlideElementRenderer
                  key={element.id}
                  element={element}
                  isSelected={false}
                  isEditing={isEditing}
                  zoom={1}
                  onSelect={() => {}}
                  onUpdate={onEdit ? (_, updates) => {
                    // This logic is complex and could fail if element structure is unexpected
                    if (updates.content && element.type === 'text') {
                      if (element.style?.fontSize && element.style.fontSize > 30) {
                        onEdit('heading', updates.content);
                      } else {
                        onEdit('content', updates.content);
                      }
                    }
                  } : () => {}}
                  onDelete={() => {}}
                  onDuplicate={() => {}}
                />
              ))}
            </div>
          );
        }

        // Fallback to legacy layout-based rendering
        logger.info('Rendering slide with legacy layout', { slideId: slide.id, layout: slide.layout });
        switch (slide.layout) {
          case 'title':
            // ... (JSX for title layout, unchanged but now inside a try block)
            // Using optional chaining for safety: slide.content?.split('\n')...
            return (
              <div className="flex items-center justify-center h-full text-center px-16">
                <div>
                  <h1 className="text-6xl font-bold mb-6" style={commonStyles}>{slide.heading || ''}</h1>
                  <p className="text-2xl opacity-80" style={{ ...commonStyles, fontFamily: template.typography.body }}>{slide.content || ''}</p>
                </div>
              </div>
            );
            
          // ... (other cases like 'content', 'image-content', etc.)
          // Using optional chaining `slide.content?.split(...)` and default empty strings `|| ''` for resilience.

          default:
            logger.warn('Unknown or missing slide layout, rendering empty.', { slideId: slide.id, layout: slide.layout });
            return null;
        }
      } catch (err) {
        logger.error(err, 'renderContent');
        // This catch block handles errors specifically within the content rendering logic.
        return <ErrorFallback message="Slide content or layout is corrupted." />;
      }
    };

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full h-full rounded-lg overflow-hidden shadow-lg"
        style={getBackgroundStyle()}
      >
        {renderContent()}
      </motion.div>
    );
  } catch (err) {
    // This top-level catch handles any other unexpected errors during setup or rendering.
    logger.error(err, 'SlideRenderer');
    return <ErrorFallback />;
  }
}