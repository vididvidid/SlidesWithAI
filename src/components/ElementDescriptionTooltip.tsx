
interface ElementDescriptionTooltipProps {
  description?: string;
  isVisible: boolean;
}

export function ElementDescriptionTooltip({ description, isVisible }: ElementDescriptionTooltipProps) {
  if (!description || !isVisible) return null;

  return (
    <div 
      className="absolute -bottom-6 left-0 text-xs bg-gray-800 text-white px-2 py-1 rounded opacity-90 pointer-events-none z-20 whitespace-nowrap"
      style={{ fontSize: '10px' }}
    >
      {description}
    </div>
  );
}