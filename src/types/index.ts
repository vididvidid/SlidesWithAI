// src/types/index.ts

export interface ChartData {
  name: string;
  [key: string]: string | number;
}

export interface ChartConfig {
  type: 'bar' | 'line' | 'area' | 'pie' | 'scatter' | 'radar' | 'composed';
  data: ChartData[];
  xAxisKey: string;
  yAxisKeys: string[];
  colors: string[];
  title?: string;
  showLegend?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  animationDuration?: number;
  dataLabels?: boolean;
  customization?: {
    barRadius?: number;
    strokeWidth?: number;
    fillOpacity?: number;
    dot?: boolean;
    smooth?: boolean;
  };
}

export interface SlideElement {
  id: string;
  type: 'text' | 'image' | 'shape' | 'icon' | 'chart';
  position: { x: number; y: number };
  size: { width: number; height: number };
  rotation?: number;
  zIndex: number;
  content?: string;
  // For AI content generation - describes what type of content should go here
  description?: string;
  style: {
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
    borderRadius?: number;
    fontSize?: number;
    fontWeight?: string;
    fontFamily?: string;
    color?: string;
    opacity?: number;
    shadow?: string;
    fontStyle?: 'normal' | 'italic';
    textDecoration?: 'none' | 'underline' | 'line-through';
    textAlign?: 'left' | 'center' | 'right' | 'justify';
  };
  // For shapes
  shape?: 'rectangle' | 'circle' | 'triangle' | 'arrow' | 'star';
  // For images
  src?: string;
  alt?: string;
  // For charts
  chartConfig?: ChartConfig;
}

export interface Slide {
  id: string;
  elements: SlideElement[];
  background?: {
    type: 'color' | 'gradient' | 'image';
    value: string;
  };
  // Legacy fields for backward compatibility
  heading?: string;
  content?: string;
  imageUrl?: string;
  layout?: 'title' | 'content' | 'image-content' | 'full-image' | 'custom';
}

export interface SlideDeck {
  id: string;
  title: string;
  slides: Slide[];
  templateId: string;
  createdAt: string;
  updatedAt: string;
  thumbnail?: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  previewImage: string;
  category: 'business' | 'creative' | 'academic' | 'minimal';
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  typography: {
    heading: string;
    body: string;
  };
  // Template slide layouts - these define the design structure
  slideLayouts?: {
    title?: Slide;  // Layout for title slides
    content?: Slide;  // Layout for content slides
    custom?: Slide[];  // Additional custom layouts
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export type AppView = 'landing' | 'dashboard' | 'create' | 'edit' | 'present' | 'template-builder' | 'template-design' | 'json-view';

export interface EditorState {
  selectedElements: string[];
  clipboard: SlideElement[];
  zoom: number;
  gridEnabled: boolean;
  snapToGrid: boolean;
  tool: 'select' | 'move' | 'text' | 'rectangle' | 'circle' | 'triangle' | 'arrow' | 'star' | 'image' | 'chart';
}

export interface HistoryState {
  deck: SlideDeck;
  slideIndex: number;
  editorState: EditorState;
  timestamp: number;
}

// --- NEW TYPES FOR GENERATION WIZARD ---
export interface GenerationOutline {
  title: string;
  headings: string[];
}

export type LayoutType = 'title' | 'title_content' | 'two_column' | 'image_left' | 'statement';

export interface GenerationState {
  step: 'prompt' | 'outline' | 'layout' | 'generating' | 'error';
  prompt: string;
  outline: GenerationOutline | null;
  selectedLayouts: { [slideIndex: number]: LayoutType };
  errorMessage?: string;
}
// --- END NEW TYPES ---
export interface CustomLayout {
  id: string;
  name: string;
  elements: SlideElement[];
}
export interface AppState {
  currentView: AppView;
  user: User | null;
  currentDeck: SlideDeck | null;
  selectedTemplate: Template | null;
  decks: SlideDeck[];
  isGenerating: boolean;
  editorState: EditorState;
  currentSlideIndex: number;
  history: HistoryState[];
  historyIndex: number;
  templateInProgress?: Partial<Template>;
  // NEW: Add generationState to the main AppState
  generationState?: GenerationState;
}