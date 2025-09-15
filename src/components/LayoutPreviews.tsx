
import type { LayoutType, SlideElement } from '../types';

/**
 * A constant defining the properties of each available layout.
 * Each element now includes the required 'zIndex' property.
 */
export const predefinedLayouts: Record<LayoutType, { name: string; description: string; elements: SlideElement[] }> = {
  title: { 
    name: 'Title Slide', 
    description: 'A large title and a subtitle.',
    elements: [
      { id: 'p1', type: 'text', description: 'title', position: { x: 10, y: 30 }, size: { width: 80, height: 20 }, style: { backgroundColor: '#cbd5e1' }, zIndex: 1 }, // Added zIndex
      { id: 'p2', type: 'text', description: 'content', position: { x: 25, y: 55 }, size: { width: 50, height: 10 }, style: { backgroundColor: '#e2e8f0' }, zIndex: 2 }, // Added zIndex
    ]
  },
  title_content: { 
    name: 'Title & Content', 
    description: 'A heading with body text.',
    elements: [
      { id: 'p1', type: 'text', description: 'title', position: { x: 10, y: 10 }, size: { width: 80, height: 15 }, style: { backgroundColor: '#cbd5e1' }, zIndex: 1 }, // Added zIndex
      { id: 'p2', type: 'text', description: 'content', position: { x: 10, y: 30 }, size: { width: 80, height: 55 }, style: { backgroundColor: '#e2e8f0' }, zIndex: 2 }, // Added zIndex
    ]
  },
  statement: { 
    name: 'Statement', 
    description: 'A single, bold sentence.',
    elements: [
      { id: 'p1', type: 'text', description: 'title', position: { x: 10, y: 40 }, size: { width: 80, height: 20 }, style: { backgroundColor: '#cbd5e1' }, zIndex: 1 }, // Added zIndex
    ]
  },
  two_column: { 
    name: 'Two Column', 
    description: 'Side-by-side content.',
    elements: [
      { id: 'p1', type: 'text', description: 'content', position: { x: 5, y: 10 }, size: { width: 43, height: 80 }, style: { backgroundColor: '#e2e8f0' }, zIndex: 1 }, // Added zIndex
      { id: 'p2', type: 'text', description: 'content', position: { x: 52, y: 10 }, size: { width: 43, height: 80 }, style: { backgroundColor: '#e2e8f0' }, zIndex: 2 }, // Added zIndex
    ]
  },
  image_left: { 
    name: 'Image Left', 
    description: 'Image on the left, text right.',
    elements: [
      { id: 'p1', type: 'image', description: 'image', position: { x: 5, y: 10 }, size: { width: 40, height: 80 }, style: { backgroundColor: '#cbd5e1' }, zIndex: 1 }, // Added zIndex
      { id: 'p2', type: 'text', description: 'content', position: { x: 50, y: 10 }, size: { width: 45, height: 80 }, style: { backgroundColor: '#e2e8f0' }, zIndex: 2 }, // Added zIndex
    ]
  },
};

/**
 * A simple, stateless component to render a visual preview of a slide layout.
 */
export const LayoutPreview = ({ elements = [] }: { elements: SlideElement[] }) => {
  return (
    <div className="w-full h-full p-1 border rounded-md bg-gray-50 relative">
      {elements.map(el => (
        <div 
          key={el.id}
          style={{
            position: 'absolute',
            left: `${el.position.x}%`,
            top: `${el.position.y}%`,
            width: `${el.size.width}%`,
            height: `${el.size.height}%`,
            backgroundColor: el.style.backgroundColor || '#cbd5e1',
            zIndex: el.zIndex, // Use the zIndex for stacking
          }}
          className="rounded-sm"
        />
      ))}
    </div>
  );
};