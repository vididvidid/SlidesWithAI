import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { useEffect, useRef } from 'react';

interface FloatingToolbarProps {
  rect: DOMRect;
  onRewrite: () => void;
  onClose: () => void;
}

export function FloatingToolbar({ rect, onRewrite, onClose }: FloatingToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Style to position the toolbar. We place it 8px below the selection.
  const style = {
    position: 'fixed' as const,
    top: `${rect.bottom + 8}px`,
    left: `${rect.left + rect.width / 2}px`,
    transform: 'translateX(-50%)', // Horizontally center it on the selection
    zIndex: 10000,
  };

  // Effect to handle clicks outside the toolbar to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    // Add listener on mount
    document.addEventListener('mousedown', handleClickOutside);
    // Cleanup listener on unmount
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  // Use a portal to render the toolbar at the root of the document
  // This prevents z-index and overflow issues with parent containers.
  return createPortal(
    <motion.div
      ref={toolbarRef}
      style={style}
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.1, ease: 'easeOut' }}
      className="bg-gray-800 text-white rounded-lg shadow-xl p-1 flex items-center"
    >
      <Button
        variant="ghost"
        size="sm"
        className="text-white hover:bg-gray-700 hover:text-white"
        onClick={onRewrite}
      >
        <Sparkles className="w-4 h-4 mr-2 text-purple-400" />
        Rewrite with AI
      </Button>
    </motion.div>,
    document.body
  );
}