// PresentationMode.tsx with Logging and Error Handling

import { useState, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Play, Pause,Fullscreen
} from 'lucide-react';
import type { SlideDeck, Template } from '../types';
import { SlideRenderer } from './SlideRenderer';
import { toast } from 'sonner'; // Assuming sonner for user feedback on errors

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

interface PresentationModeProps {
  deck: SlideDeck;
  template: Template;
  onExit: () => void;
}

export function PresentationMode({ deck, template, onExit }: PresentationModeProps) {
  try {
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const [isAutoPlay, setIsAutoPlay] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [timeRemaining, setTimeRemaining] = useState(30);

    const currentSlide = deck.slides[currentSlideIndex];
    const progress = ((currentSlideIndex + 1) / deck.slides.length) * 100;

    const nextSlide = useCallback(() => {
      try {
        if (currentSlideIndex < deck.slides.length - 1) {
          setCurrentSlideIndex(currentSlideIndex + 1);
          // setTimeRemaining(30);
          logger.info('Navigated to next slide', { from: currentSlideIndex, to: currentSlideIndex + 1 });
        } else if (isAutoPlay) {
          setCurrentSlideIndex(0); // Loop back to start
          setTimeRemaining(30);
          logger.info('Auto-play loop: restarting from first slide.');
        }
      } catch (err) {
        logger.error(err, 'nextSlide');
        toast.error('Error navigating to the next slide.');
      }
    }, [currentSlideIndex, deck.slides.length, isAutoPlay]);

    const prevSlide = useCallback(() => {
      try {
        if (currentSlideIndex > 0) {
          setCurrentSlideIndex(currentSlideIndex - 1);
          setTimeRemaining(30);
          logger.info('Navigated to previous slide', { from: currentSlideIndex, to: currentSlideIndex - 1 });
        }
      } catch (err) {
        logger.error(err, 'prevSlide');
        toast.error('Error navigating to the previous slide.');
      }
    }, [currentSlideIndex]);

    // const goToSlide = (index: number) => {
    //   try {
    //     if (index >= 0 && index < deck.slides.length) {
    //       setCurrentSlideIndex(index);
    //       setTimeRemaining(30);
    //       logger.info('Jumped to slide', { from: currentSlideIndex, to: index });
    //     } else {
    //       logger.warn('Attempted to navigate to an invalid slide index', { index, slideCount: deck.slides.length });
    //     }
    //   } catch (err) {
    //     logger.error(err, 'goToSlide');
    //     toast.error('Error navigating to the selected slide.');
    //   }
    // };
    
    const toggleFullscreen = async () => {
      try {
        if (!document.fullscreenEnabled) {
  toast.info('Fullscreen mode is not supported by your browser.');
  logger.warn('Fullscreen API not enabled or supported.');
  return;
}
        if (document.fullscreenElement) {
          await document.exitFullscreen();
          logger.info('Exited fullscreen mode.');
        } else {
          await document.documentElement.requestFullscreen();
          logger.info('Entered fullscreen mode.');
        }
      } catch (err) {
        logger.error(err, 'toggleFullscreen');
        toast.error('Could not switch fullscreen mode.');
      }
    };

    // Component lifecycle and auto-play timer
    useEffect(() => {
      try {
        logger.info('Presentation mode entered', { deckTitle: deck.title });
        if (!isAutoPlay) return;

        const interval = setInterval(() => {
          setTimeRemaining((prev) => {
            if (prev <= 1) {
              nextSlide();
              return 30;
            }
            return prev - 1;
          });
        }, 1000);

        return () => {
          clearInterval(interval);
          logger.info('Presentation mode exited or auto-play stopped.');
        };
      } catch (err) {
        logger.error(err, 'useEffect[isAutoPlay, nextSlide]');
      }
    }, [isAutoPlay, nextSlide, deck.title]);

    // Keyboard navigation
    useEffect(() => {
      const handleKeyPress = (event: KeyboardEvent) => {
        try {
          switch (event.key) {
            case 'ArrowRight': case ' ': event.preventDefault(); nextSlide(); break;
            case 'ArrowLeft': event.preventDefault(); prevSlide(); break;
            case 'Escape': onExit(); break;
            case 'f': case 'F': toggleFullscreen(); break;
          }
        } catch (err) {
          logger.error(err, 'handleKeyPress');
        }
      };
      document.addEventListener('keydown', handleKeyPress);
      return () => document.removeEventListener('keydown', handleKeyPress);
    }, [nextSlide, prevSlide, onExit]);

    // Hide controls after inactivity
    useEffect(() => {
      let timer: NodeJS.Timeout;
      const resetTimer = () => {
        setShowControls(true);
        clearTimeout(timer);
        timer = setTimeout(() => setShowControls(false), 3000);
      };
      try {
        document.addEventListener('mousemove', resetTimer);
        document.addEventListener('click', resetTimer);
        resetTimer(); // Initial call
        return () => {
          document.removeEventListener('mousemove', resetTimer);
          document.removeEventListener('click', resetTimer);
          clearTimeout(timer);
        };
      } catch (err) {
        logger.error(err, 'useEffect[inactivity timer]');
      }
    }, []);

    // The JSX remains largely the same, but onClick handlers now call the robust functions.
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col">
        {/* Top Controls */}
        <div className={`absolute top-0 left-0 right-0 z-10 p-4 transition-opacity duration-300 ${ showControls ? 'opacity-100' : 'opacity-0' }`}>
            {/* ... */}
            <Button variant="ghost" size="sm" onClick={() => setIsAutoPlay(!isAutoPlay)} className="text-white">
                {isAutoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            {/* ... */}
            <Button variant="ghost" size="sm" className="text-white" onClick={toggleFullscreen}>
                <Fullscreen className="w-4 h-4" />
            </Button>
            {/* ... */}
        </div>

        {/* Main Slide Renderer */}
        <div className="flex-1 flex items-center justify-center p-8">
          <SlideRenderer slide={currentSlide} template={template} isEditing={false} />
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-4">
  <Progress value={progress} className="w-full" />
  {isAutoPlay && (
    <p className="text-white text-center mt-2 text-sm">
      Next slide in {timeRemaining}s
    </p>
  )}
</div>
        </div>
    );
  } catch (err) {
    logger.error(err, 'PresentationMode');
    // Render a fallback UI if a critical error occurs during setup.
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center text-white p-8">
        <h2 className="text-2xl font-bold text-red-500">A critical error occurred.</h2>
        <p className="mt-2 text-center">Unable to start the presentation. Please try again.</p>
        <Button onClick={onExit} variant="destructive" className="mt-6">
          Exit Presentation
        </Button>
      </div>
    );
  }
}