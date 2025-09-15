import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { ChartEditor } from "./ChartEditor";
import { ExportProgress } from "./ExportProgress";
import type { ChartConfig } from "../types";
import { exportPresentation } from "../utils/exportUtils";
import { toast } from "sonner";
import {
  ArrowLeft,
  Play,
  Download,
  Share2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Palette,
  Code,
  Layers,
  Grid3X3,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

import type { SlideDeck, Template, SlideElement, EditorState } from "../types";
import { SlideElementRenderer } from "./SlideElementRenderer";
import { EditorToolbar } from "./EditorToolbar";
import { motion, AnimatePresence } from "motion/react";

// Define the component's props interface
interface AdvancedSlideEditorProps {
  deck: SlideDeck;
  template: Template;
  templates: Template[];
  currentSlideIndex: number;
  editorState: EditorState;
  onBack: () => void;
  onUpdateSlideElement: (
    slideId: string,
    elementId: string,
    updates: Partial<SlideElement>
  ) => void;
  onAddSlideElement: (
    slideId: string,
    element: Omit<SlideElement, "id">
  ) => string;
  onDeleteSlideElement: (slideId: string, elementId: string) => void;
  onChangeTemplate: (templateId: string) => void;
  onPresent: () => void;
  onSetCurrentSlide: (index: number) => void;
  onUpdateEditorState: (updates: Partial<EditorState>) => void;
  onExportJSON: () => void;
  onAddSlide: (afterIndex?: number) => void;
  onCopyElements: () => void;
  onPasteElements: () => void;
  onAddImageElement: (file: File) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onBringToFront: () => void;
  onSendToBack: () => void;
  isTemplateMode?: boolean;
}

/**
 * AdvancedSlideEditor is a full-featured component for creating and editing presentation slides.
 * It includes a main canvas, slide thumbnails, a toolbar, and various panels for managing content.
 */
export function AdvancedSlideEditor({
  deck,
  template,
  templates,
  currentSlideIndex,
  editorState,
  onBack,
  onUpdateSlideElement,
  onAddSlideElement,
  onDeleteSlideElement,
  onChangeTemplate,
  onPresent,
  onSetCurrentSlide,
  onUpdateEditorState,
  onExportJSON,
  onAddSlide,
  onCopyElements,
  onPasteElements,
  onAddImageElement,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onBringToFront,
  onSendToBack,
  isTemplateMode = false,
}: AdvancedSlideEditorProps) {
  // Component state management
  const [showLayersPanel, setShowLayersPanel] = useState(false);
  const [showChartEditor, setShowChartEditor] = useState(false);
  const [editingChartId, setEditingChartId] = useState<string | null>(null);
  const [exportState, setExportState] = useState({
    isVisible: false,
    format: null as "pdf" | "pptx" | "html" | null,
    progress: 0,
    isComplete: false,
    error: null as string | null,
  });

  // Refs for DOM elements to manage scrolling and canvas interactions
  const canvasRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const previousZoomRef = useRef(editorState.zoom);

  const currentSlide = deck.slides[currentSlideIndex];

  // Effect to handle canvas centering when zoom level changes
  useEffect(() => {
    if (
      scrollContainerRef.current &&
      previousZoomRef.current !== editorState.zoom
    ) {
      const container = scrollContainerRef.current;
      const zoomRatio = editorState.zoom / previousZoomRef.current;

      const currentScrollLeft = container.scrollLeft;
      const currentScrollTop = container.scrollTop;

      const newScrollLeft =
        currentScrollLeft * zoomRatio +
        (container.clientWidth * (zoomRatio - 1)) / 2;
      const newScrollTop =
        currentScrollTop * zoomRatio +
        (container.clientHeight * (zoomRatio - 1)) / 2;

      container.scrollLeft = newScrollLeft;
      container.scrollTop = newScrollTop;

      previousZoomRef.current = editorState.zoom;
    }
  }, [editorState.zoom]);

  // Effect to set up global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      // Prevent shortcuts from firing when typing in an input field
      const isInTextEditor =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement;

      // Handle Ctrl/Cmd key combinations
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case "c":
            if (!isInTextEditor && editorState.selectedElements.length > 0) {
              e.preventDefault();
              onCopyElements();
            }
            break;
          case "v":
            if (!isInTextEditor && editorState.clipboard.length > 0) {
              e.preventDefault();
              onPasteElements();
            }
            break;
          case "a":
            if (!isInTextEditor) {
              e.preventDefault();
              const allElementIds =
                currentSlide.elements?.map((el) => el.id) || [];
              onUpdateEditorState({ selectedElements: allElementIds });
            }
            break;
          case "z":
            e.preventDefault();
            if (e.shiftKey) {
              if (canRedo) onRedo();
            } else {
              if (canUndo) onUndo();
            }
            break;
          case "y": // Redo shortcut
            e.preventDefault();
            if (canRedo) onRedo();
            break;
        }
      }

      // Handle Delete/Backspace for selected elements
      if (e.key === "Delete" || e.key === "Backspace") {
        if (!isInTextEditor && editorState.selectedElements.length > 0) {
          e.preventDefault();
          editorState.selectedElements.forEach((elementId) => {
            onDeleteSlideElement(currentSlide.id, elementId);
          });
        }
      }

      // Handle Escape to deselect all elements
      if (e.key === "Escape") {
        onUpdateEditorState({ selectedElements: [] });
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [
    editorState,
    currentSlide,
    onCopyElements,
    onPasteElements,
    onUpdateEditorState,
    onDeleteSlideElement,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
  ]);

  // Callback for selecting an element on the canvas
  const handleElementSelect = useCallback(
    (elementId: string, addToSelection = false) => {
      if (addToSelection) {
        const newSelection = editorState.selectedElements.includes(elementId)
          ? editorState.selectedElements.filter((id) => id !== elementId)
          : [...editorState.selectedElements, elementId];
        onUpdateEditorState({ selectedElements: newSelection });
      } else {
        onUpdateEditorState({ selectedElements: [elementId] });
      }
    },
    [editorState.selectedElements, onUpdateEditorState]
  );

  // Callback to change the active tool in the toolbar
  const handleToolChange = useCallback(
    (tool: EditorState["tool"]) => {
      onUpdateEditorState({ tool, selectedElements: [] });
    },
    [onUpdateEditorState]
  );

  // Callback for creating a new element when clicking on the canvas
  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target !== e.currentTarget) return; // Ignore clicks on existing elements

      // Deselect elements if using the select tool
      if (editorState.tool === "select" || editorState.tool === "move") {
        onUpdateEditorState({ selectedElements: [] });
        return;
      }

      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      // Calculate click position relative to the canvas
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      let newElement: Omit<SlideElement, "id">;

      // Create a new element based on the currently selected tool
      switch (editorState.tool) {
        case "text":
          newElement = {
            type: "text",
            position: { x, y },
            size: { width: 200, height: 50 },
            zIndex: Date.now(),
            content: "New Text",
            style: {
              fontSize: 16,
              fontWeight: "normal",
              color: template.colors.text,
              fontFamily: "Inter, sans-serif",
            },
          };
          break;
        case "rectangle":
          newElement = {
            type: "shape",
            shape: "rectangle",
            position: { x, y },
            size: { width: 120, height: 80 },
            zIndex: Date.now(),
            style: {
              backgroundColor: template.colors.accent || "#3b82f6",
              borderColor: template.colors.primary || "#1e40af",
              borderWidth: 2,
            },
          };
          break;
        case "circle":
          newElement = {
            type: "shape",
            shape: "circle",
            position: { x, y },
            size: { width: 100, height: 100 },
            zIndex: Date.now(),
            style: {
              backgroundColor: template.colors.accent || "#10b981",
              borderColor: template.colors.primary || "#047857",
              borderWidth: 2,
            },
          };
          break;
        case "chart":
          const defaultChartConfig: ChartConfig = {
            type: "bar",
            data: [
              { name: "Jan", Sales: 4000 },
              { name: "Feb", Sales: 3000 },
              { name: "Mar", Sales: 2000 },
            ],
            xAxisKey: "name",
            yAxisKeys: ["Sales"],
            colors: ["#8884d8"],
            title: "Monthly Data",
            showLegend: true,
            showGrid: true,
            showTooltip: true,
          };
          newElement = {
            type: "chart",
            position: { x, y },
            size: { width: 400, height: 300 },
            zIndex: Date.now(),
            style: {},
            chartConfig: defaultChartConfig,
          };
          break;
        default:
          return;
      }

      const elementId = onAddSlideElement(currentSlide.id, newElement);
      if (elementId) {
        // Automatically select the new element and switch back to the select tool
        onUpdateEditorState({ selectedElements: [elementId], tool: "select" });
        // Open the chart editor if a chart was just added
        if (editorState.tool === "chart") {
          setEditingChartId(elementId);
          setShowChartEditor(true);
        }
      }
    },
    [
      editorState.tool,
      currentSlide.id,
      template.colors,
      onAddSlideElement,
      onUpdateEditorState,
    ]
  );

  // Callback to duplicate a selected element
  const handleElementDuplicate = useCallback(
    (elementId: string) => {
      const element = currentSlide.elements?.find((el) => el.id === elementId);
      if (element) {
        const newElement = {
          ...element,
          position: { x: element.position.x + 20, y: element.position.y + 20 },
          zIndex: Date.now(),
        };
        delete (newElement as any).id; // Remove ID to ensure a new one is generated
        const newElementId = onAddSlideElement(currentSlide.id, newElement);
        if (newElementId) {
          onUpdateEditorState({ selectedElements: [newElementId] });
        }
      }
    },
    [currentSlide, onAddSlideElement, onUpdateEditorState]
  );

  // Callback to apply formatting (e.g., bold, italic) to selected text elements
  const handleApplyFormatting = useCallback(
    (property: string, value: any) => {
      editorState.selectedElements.forEach((elementId) => {
        const element = currentSlide.elements?.find(
          (el) => el.id === elementId
        );
        if (element?.type === "text") {
          onUpdateSlideElement(currentSlide.id, elementId, {
            style: { ...element.style, [property]: value },
          });
        }
      });
    },
    [editorState.selectedElements, currentSlide, onUpdateSlideElement]
  );

  // Callbacks for chart editor modal
  const handleChartUpdate = useCallback(
    (config: ChartConfig) => {
      if (editingChartId) {
        onUpdateSlideElement(currentSlide.id, editingChartId, {
          chartConfig: config,
        });
      }
    },
    [editingChartId, currentSlide.id, onUpdateSlideElement]
  );

  const handleChartEditorClose = useCallback(() => {
    setShowChartEditor(false);
    setEditingChartId(null);
  }, []);

  // Callback to open chart editor on double click
  const handleDoubleClickChart = useCallback(
    (elementId: string) => {
      const element = currentSlide.elements?.find((el) => el.id === elementId);
      if (element?.type === "chart") {
        setEditingChartId(elementId);
        setShowChartEditor(true);
      }
    },
    [currentSlide.elements]
  );

  // Callback to handle presentation export
  const handleExport = useCallback(
    async (format: "pdf" | "pptx" | "html") => {
      setExportState({
        isVisible: true,
        format,
        progress: 0,
        isComplete: false,
        error: null,
      });
      try {
        await exportPresentation(format, deck, template, (progress) => {
          setExportState((prev) => ({ ...prev, progress }));
        });
        setExportState((prev) => ({
          ...prev,
          isComplete: true,
          progress: 100,
        }));
        toast.success(`Successfully exported to ${format.toUpperCase()}!`);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Export failed";
        setExportState((prev) => ({ ...prev, error: errorMessage }));
        toast.error(errorMessage);
      }
    },
    [deck, template]
  );

  const handleExportClose = useCallback(() => {
    setExportState({
      isVisible: false,
      format: null,
      progress: 0,
      isComplete: false,
      error: null,
    });
  }, []);

  const handleExportRetry = useCallback(() => {
    if (exportState.format) {
      handleExport(exportState.format);
    }
  }, [exportState.format, handleExport]);

  // Helper to get full data for currently selected elements
  const getSelectedElements = useCallback(() => {
    return editorState.selectedElements
      .map((id) => currentSlide.elements?.find((el) => el.id === id))
      .filter((el): el is SlideElement => el != null);
  }, [editorState.selectedElements, currentSlide.elements]);

  // Navigation functions
  const nextSlide = () => {
    if (currentSlideIndex < deck.slides.length - 1) {
      onSetCurrentSlide(currentSlideIndex + 1);
      onUpdateEditorState({ selectedElements: [] });
    }
  };
  const prevSlide = () => {
    if (currentSlideIndex > 0) {
      onSetCurrentSlide(currentSlideIndex - 1);
      onUpdateEditorState({ selectedElements: [] });
    }
  };

  // Helper to determine the slide background style
  const getBackgroundStyle = () => {
    const bg = currentSlide.background;
    if (bg) {
      if (bg.type === "gradient") return { background: bg.value };
      if (bg.type === "image") return { backgroundImage: `url(${bg.value})` };
      return { backgroundColor: bg.value };
    }
    // Fallback to template background
    if (template.colors.background.includes("gradient")) {
      return { background: template.colors.background };
    }
    return { backgroundColor: template.colors.background };
  };

  return (
    <div className="h-screen bg-gray-100 flex flex-col">
      {/* Top Header Bar */}
      <header className="bg-white border-b border-gray-200 flex-shrink-0">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Left side: Back button and title */}
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="font-semibold">{deck.title}</h1>
                <p className="text-sm text-muted-foreground">
                  Slide {currentSlideIndex + 1} of {deck.slides.length}
                </p>
              </div>
            </div>

            {/* Right side: Actions like Layers, Template, Export, Share, Present */}
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowLayersPanel(!showLayersPanel)}
              >
                <Layers className="w-4 h-4 mr-2" />
                Layers
              </Button>
              {/* Template switcher dropdown */}
              {!isTemplateMode && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Palette className="w-4 h-4 mr-2" />
                      {template.name}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {templates.map((t) => (
                      <DropdownMenuItem
                        key={t.id}
                        onClick={() => onChangeTemplate(t.id)}
                        className={template.id === t.id ? "bg-accent" : ""}
                      >
                        {t.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {/* Export options dropdown */}
              {!isTemplateMode && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={onExportJSON}>
                      <Code className="w-4 h-4 mr-2" />
                      Export JSON
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExport("pdf")}>
                      <Download className="w-4 h-4 mr-2" />
                      Export as PDF
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <Button variant="outline">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button
                onClick={onPresent}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Play className="w-4 h-4 mr-2" />
                Present
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Toolbar */}
      <EditorToolbar
        editorState={editorState}
        onToolChange={handleToolChange}
        onZoomChange={(zoom) => onUpdateEditorState({ zoom })}
        onUndo={onUndo}
        onRedo={onRedo}
        onCopy={onCopyElements}
        onPaste={onPasteElements}
        hasSelection={editorState.selectedElements.length > 0}
        canUndo={canUndo}
        canRedo={canRedo}
        onApplyFormatting={handleApplyFormatting}
        selectedElements={getSelectedElements()}
        onAddImageElement={onAddImageElement}
        onBringToFront={onBringToFront}
        onSendToBack={onSendToBack}
      />

      {/* Main Editor Layout */}
      <div className="flex flex-1 overflow-hidden h-0">
        {/* Left Panel: Slide Thumbnails */}
        <div className="w-64 bg-white border-r border-gray-200 flex-shrink-0 flex flex-col h-full">
          <div className="p-4 flex-shrink-0 flex items-center justify-between">
            <h3 className="font-medium">Slides</h3>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onAddSlide(currentSlideIndex)}
              title="Add new slide"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex-1 px-4 pb-4 overflow-y-auto min-h-0">
            <div className="space-y-2">
              {deck.slides.map((slide, index) => (
                <Card
                  key={slide.id}
                  className={`cursor-pointer transition-all group relative ${
                    index === currentSlideIndex
                      ? "ring-2 ring-blue-500"
                      : "hover:shadow-md"
                  }`}
                  onClick={() => onSetCurrentSlide(index)}
                >
                  <CardContent className="p-3">
                    {/* Miniature preview of the slide content */}
                    <div className="aspect-video bg-gray-100 rounded mb-2 overflow-hidden">
                      <div
                        className="w-full h-full relative"
                        style={{
                          ...getBackgroundStyle(),
                          // Scale down the content for the thumbnail view
                          transform: "scale(0.15)",
                          transformOrigin: "top left",
                          width: "666%",
                          height: "666%",
                        }}
                      >
                        {slide.elements?.map((element) => (
                          <SlideElementRenderer
                            key={element.id}
                            element={element}
                            isSelected={false}
                            isEditing={false}
                            zoom={1}
                            onSelect={() => {}}
                            onUpdate={() => {}}
                            onDelete={() => {}}
                            onDuplicate={() => {}}
                          />
                        ))}
                      </div>
                    </div>
                    {/* Slide details */}
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium line-clamp-1">
                        {slide.heading || `Slide ${index + 1}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {slide.elements?.length || 0} elements
                      </p>
                    </div>
                  </CardContent>

                  {/*
                    FIX: This dropdown menu was removed because the `actions` prop was not defined,
                    which caused a runtime error. To re-enable this, you must define and pass
                    an `actions` object with `rewriteSlide` and `changeSlideLayout` methods.
                  */}
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Center Panel: Main Slide Canvas */}
        <div className="flex-1 flex flex-col min-w-0">
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-auto min-h-0"
            style={{ padding: `${200 * editorState.zoom}px` }}
          >
            {/* The canvas area which scales with zoom */}
            <div
              className="relative mx-auto"
              style={{
                width: `${800 * editorState.zoom}px`,
                height: `${450 * editorState.zoom}px`,
              }}
            >
              {/* The actual slide content container */}
              <div
                className="w-full h-full relative border shadow-lg"
                style={{
                  width: "800px",
                  height: "450px",
                  transform: `scale(${editorState.zoom})`,
                  transformOrigin: "top left",
                }}
              >
                <div
                  ref={canvasRef}
                  data-canvas="true"
                  className={`w-full h-full relative ${
                    editorState.tool === "select" || editorState.tool === "move"
                      ? "cursor-default"
                      : "cursor-crosshair"
                  }`}
                  style={getBackgroundStyle()}
                  onClick={handleCanvasClick}
                >
                  {/* Optional grid overlay */}
                  {editorState.gridEnabled && (
                    <div
                      className="absolute inset-0 pointer-events-none opacity-20"
                      style={{
                        backgroundImage: `linear-gradient(to right, #ddd 1px, transparent 1px), linear-gradient(to bottom, #ddd 1px, transparent 1px)`,
                        backgroundSize: `20px 20px`,
                      }}
                    />
                  )}
                  {/* Render all elements on the current slide */}
                  <AnimatePresence>
                    {currentSlide.elements?.map((element) => (
                      <SlideElementRenderer
                        key={element.id}
                        element={element}
                        isSelected={editorState.selectedElements.includes(
                          element.id
                        )}
                        isEditing={true}
                        zoom={editorState.zoom}
                        onSelect={handleElementSelect}
                        onUpdate={(elementId, updates) =>
                          onUpdateSlideElement(
                            currentSlide.id,
                            elementId,
                            updates
                          )
                        }
                        onDelete={(elementId) =>
                          onDeleteSlideElement(currentSlide.id, elementId)
                        }
                        onDuplicate={handleElementDuplicate}
                        onDoubleClick={handleDoubleClickChart}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Controls Bar */}
          <div className="bg-white border-t border-gray-200 p-4 flex-shrink-0">
            <div className="flex items-center justify-between">
              {/* Slide navigation controls */}
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  onClick={prevSlide}
                  disabled={currentSlideIndex === 0}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-muted-foreground px-4">
                  {currentSlideIndex + 1} / {deck.slides.length}
                </span>
                <Button
                  variant="outline"
                  onClick={nextSlide}
                  disabled={currentSlideIndex === deck.slides.length - 1}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              {/* Status information badges */}
              <div className="flex items-center space-x-4">
                <Badge variant="outline">{template.name}</Badge>
                <Badge variant="secondary">
                  {editorState.selectedElements.length} selected
                </Badge>
                <Badge variant="secondary">
                  {Math.round(editorState.zoom * 100)}% zoom
                </Badge>
              </div>
              {/* Utility and view controls */}
              <div className="flex items-center space-x-2">
                <Button
                  variant={editorState.gridEnabled ? "default" : "outline"}
                  size="sm"
                  onClick={() =>
                    onUpdateEditorState({
                      gridEnabled: !editorState.gridEnabled,
                    })
                  }
                  title="Toggle Grid"
                >
                  <Grid3X3 className="w-4 h-4 mr-2" /> Grid
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Layers */}
        <AnimatePresence>
          {showLayersPanel && (
            <motion.div
              initial={{ x: 300 }}
              animate={{ x: 0 }}
              exit={{ x: 300 }}
              className="w-80 bg-white border-l border-gray-200 flex-shrink-0"
            >
              <div className="p-4">
                <h3 className="font-medium mb-4">Layers</h3>
                <div className="space-y-2">
                  {currentSlide.elements
                    ?.slice() // Create a shallow copy before sorting to avoid mutating the original array
                    .sort((a, b) => b.zIndex - a.zIndex)
                    .map((element) => (
                      <div
                        key={element.id}
                        className={`p-2 rounded border cursor-pointer ${
                          editorState.selectedElements.includes(element.id)
                            ? "bg-blue-50 border-blue-500"
                            : "bg-gray-50 border-gray-200"
                        }`}
                        onClick={() => handleElementSelect(element.id)}
                      >
                        <span className="text-sm font-medium capitalize">
                          {element.type}
                        </span>
                        {element.content && (
                          <p className="text-xs text-muted-foreground mt-1 truncate">
                            {element.content}
                          </p>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      {/* Chart Editor Modal */}
      {showChartEditor &&
        editingChartId &&
        (() => {
          const element = currentSlide.elements?.find(
            (el) => el.id === editingChartId
          );
          return element?.chartConfig ? (
            <ChartEditor
              config={{
                ...element.chartConfig,
                title: element.chartConfig.title ?? "Untitled Chart",
                showLegend: element.chartConfig.showLegend ?? false,
                showGrid: element.chartConfig.showGrid ?? false,
                showTooltip: element.chartConfig.showTooltip ?? false,
                dataLabels: element.chartConfig.dataLabels ?? false,
              }}
              onUpdate={handleChartUpdate}
              onClose={handleChartEditorClose}
            />
          ) : null;
        })()}

      {/* Export Progress Modal */}
      <ExportProgress
        isVisible={exportState.isVisible}
        format={exportState.format}
        progress={exportState.progress}
        isComplete={exportState.isComplete}
        error={exportState.error}
        onClose={handleExportClose}
        onRetry={handleExportRetry}
      />
    </div>
  );
}
