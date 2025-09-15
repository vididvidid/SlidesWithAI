import { useEffect } from 'react'; // Added useEffect
import { motion } from 'framer-motion';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import { X, Download, FileText, File, Globe } from 'lucide-react';

// --- Logger Utility (Placeholder) ---
const logger = {
  info: (message: string, context?: object) => {
    console.log(`[INFO] ${new Date().toISOString()}: ${message}`, context || '');
  },
  error: (error: unknown, context: string) => {
    console.error(`[ERROR] ${new Date().toISOString()} in ${context}:`, error);
  },
};
// --- End Logger Utility ---

interface ExportProgressProps {
  isVisible: boolean;
  format: 'pdf' | 'pptx' | 'html' | null;
  progress: number;
  isComplete: boolean;
  error: string | null;
  onClose: () => void;
  onRetry?: () => void;
}

const formatIcons = {
  pdf: FileText,
  pptx: File,
  html: Globe
};

const formatNames = {
  pdf: 'PDF',
  pptx: 'PowerPoint',
  html: 'HTML'
};

export function ExportProgress({
  isVisible,
  format,
  progress,
  isComplete,
  error,
  onClose,
  onRetry
}: ExportProgressProps) {
  // --- Logging State Changes ---
  useEffect(() => {
    if (isVisible) {
      logger.info('ExportProgress modal became visible.', { format });
    }
  }, [isVisible, format]);

  useEffect(() => {
    if (isComplete) {
      logger.info('Export process reported as complete.', { format });
    }
  }, [isComplete, format]);

  useEffect(() => {
    if (error) {
      // Log the error received from props
      logger.error(new Error(error), 'Export process reported an error via props');
    }
  }, [error]);

  // --- Safe Callback Wrappers ---
  const createSafeCallback = (callback: (() => void) | undefined, name: string) => {
    // Return a no-op function if the callback is not provided
    if (!callback) return () => {};
    
    return () => {
      try {
        logger.info(`User action in ExportProgress: ${name}`);
        callback();
      } catch (err) {
        logger.error(err, `Callback execution failed: ${name}`);
      }
    };
  };
  
  const safeOnClose = createSafeCallback(onClose, 'onClose');
  const safeOnRetry = createSafeCallback(onRetry, 'onRetry');
  
  // --- Component Rendering with Top-Level Error Boundary ---
  try {
    if (!isVisible || !format) {
      return null;
    }

    // Validate that the format is supported
    if (!(format in formatIcons)) {
      logger.error(new Error(`Invalid format prop received: ${format}`), 'ExportProgress');
      // Render nothing if format is invalid to avoid crashing
      return null;
    }

    const Icon = formatIcons[format];

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-lg shadow-xl p-6 w-96 max-w-[90vw]"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Icon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium">
                  {isComplete ? 'Export Complete' : `Exporting to ${formatNames[format]}`}
                </h3>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={safeOnClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          {error ? (
            <div className="space-y-4">
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">{error}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={safeOnClose} className="flex-1">
                  Close
                </Button>
                {onRetry && (
                  <Button onClick={safeOnRetry} className="flex-1">
                    Try Again
                  </Button>
                )}
              </div>
            </div>
          ) : isComplete ? (
            <div className="space-y-4">
              <div className="text-center p-6">
                 <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Download className="w-6 h-6 text-green-600" />
                  </div>
                  <p className="text-sm text-gray-600">
                    Your {formatNames[format]} file has been downloaded successfully!
                  </p>
              </div>
              <Button onClick={safeOnClose} className="w-full">
                Done
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
            </div>
          )}
        </motion.div>
      </div>
    );
  } catch (err) {
    logger.error(err, 'ExportProgress');
    // This component is a modal overlay. Returning null is a safe fallback
    // as it will simply not render instead of crashing the app.
    return null;
  }
}