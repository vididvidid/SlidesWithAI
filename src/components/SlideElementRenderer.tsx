import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import type { SlideElement } from "../types";
import { ChartRenderer } from "./ChartRenderer";
import { ElementDescriptionTooltip } from "./ElementDescriptionTooltip";
import {
  Trash2,
  Copy,
  RotateCw,
  RotateCcw,
  Undo2,
  Palette,
  BarChart3,
} from "lucide-react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Slider } from "./ui/slider";
import { FloatingToolbar } from "./FloatingToolbar";

// --- Logger Utility for Standardized Console Output ---
// Creates a namespaced logger for easier debugging in the browser console.
const createLogger = (componentName: string, elementId: string) => ({
  info: (message: string, data?: any) =>
    console.info(
      `[${componentName}:${elementId}] INFO: ${message}`,
      data !== undefined ? data : ""
    ),
  warn: (message: string, data?: any) =>
    console.warn(
      `[${componentName}:${elementId}] WARN: ${message}`,
      data !== undefined ? data : ""
    ),
  error: (message: string, error: any, context?: any) => {
    console.error(`--- [${componentName}:${elementId}] CRITICAL ERROR ---`);
    console.error(`Message: ${message}`);
    console.error("Error Object:", error);
    if (context) console.error("Context:", context);
    console.error(`------------------------------------`);
  },
  log: (message: string, data?: any) =>
    console.log(
      `[${componentName}:${elementId}] LOG: ${message}`,
      data !== undefined ? data : ""
    ),
});

// --- Component Prop Definitions ---
interface SlideElementRendererProps {
  element: SlideElement & { slideId?: string }; // Added optional slideId for rewrite functionality
  isSelected: boolean;
  isEditing: boolean;
  zoom: number;
  onSelect: (elementId: string, addToSelection?: boolean) => void;
  onUpdate: (elementId: string, updates: Partial<SlideElement>) => void;
  onDelete: (elementId: string) => void;
  onDuplicate: (elementId: string) => void;
  onDoubleClick?: (elementId: string) => void;
  onRewriteTextSnippet?: (
    slideId: string,
    elementId: string,
    text: string
  ) => void;
}

// Type definition for resize handle directions
type ResizeDirection = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

/**
 * Renders a single element on a slide, handling all user interactions like
 * dragging, resizing, editing, and displaying contextual toolbars.
 */
export function SlideElementRenderer({
  element,
  isSelected,
  isEditing,
  zoom,
  onSelect,
  onUpdate,
  onDelete,
  onDuplicate,
  onDoubleClick,
  onRewriteTextSnippet,
}: SlideElementRendererProps) {
  const logger = createLogger("SlideElementRenderer", element.id);

  // --- State Management ---
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] =
    useState<ResizeDirection | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    elementX: 0,
    elementY: 0,
  });
  const [isUpdating, setIsUpdating] = useState(false); // Debounce state for performance
  const [showDescription, setShowDescription] = useState(false);
  const [selectionInfo, setSelectionInfo] = useState<{
    text: string;
    rect: DOMRect;
  } | null>(null);
  const elementRef = useRef<HTMLDivElement>(null);

  // --- Lifecycle Effects ---
  useEffect(() => {
    logger.info("Component has mounted.");
    return () => {
      logger.info("Component is unmounting.");
    };
  }, []);

  // --- Event Handlers ---

  // Handles the initial mouse down event to start a drag or select the element.
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      try {
        if (!isEditing) return;
        e.stopPropagation();

        const target = e.target as HTMLElement;

        // Ignore clicks on controls like resize handles or popovers
        if (
          target.closest(".resize-handle") ||
          target.closest("button") ||
          target.closest("[data-radix-popper-content-wrapper]")
        ) {
          logger.log("Mouse down on a control, ignoring drag start.");
          return;
        }

        // If clicking inside a textarea, just select the element, don't start a drag.
        if (target.tagName === "TEXTAREA" || target.tagName === "INPUT") {
          logger.log("Mouse down on an input, selecting but not dragging.");
          onSelect(element.id, e.ctrlKey || e.metaKey);
          return;
        }

        logger.log("Mouse down detected, preparing for drag.");
        onSelect(element.id, e.ctrlKey || e.metaKey);
        setIsDragging(true);

        // Record the starting position of the drag relative to the element's top-left corner.
        const rect = elementRef.current?.getBoundingClientRect();
        if (rect) {
          setDragStart({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          });
        }
      } catch (error) {
        logger.error("Error in handleMouseDown.", error, { event: e });
      }
    },
    [isEditing, element.id, onSelect]
  );

  // Handles double-click events, primarily for opening the chart editor.
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      try {
        e.stopPropagation();
        logger.log("Double click detected.");
        if (element.type === "chart" && onDoubleClick) {
          onDoubleClick(element.id);
        }
      } catch (error) {
        logger.error("Error in handleDoubleClick.", error, { event: e });
      }
    },
    [element.type, element.id, onDoubleClick]
  );

  // Handles mouse movement for dragging and resizing operations.
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isUpdating) return; // Prevent updates from firing too rapidly

      if (isDragging && !isResizing && isEditing) {
        e.preventDefault();
        const canvas = document.querySelector('[data-canvas="true"]');
        const canvasRect = canvas?.getBoundingClientRect();

        if (canvasRect) {
          // Calculate new position based on mouse movement and zoom level
          const newX = (e.clientX - canvasRect.left - dragStart.x) / zoom;
          const newY = (e.clientY - canvasRect.top - dragStart.y) / zoom;

          setIsUpdating(true);
          requestAnimationFrame(() => {
            onUpdate(element.id, {
              position: { x: Math.max(0, newX), y: Math.max(0, newY) },
            });
            setIsUpdating(false);
          });
        }
      } else if (isResizing && resizeDirection && isEditing) {
        e.preventDefault();
        const deltaX = (e.clientX - resizeStart.x) / zoom;
        const deltaY = (e.clientY - resizeStart.y) / zoom;
        let newWidth = resizeStart.width,
          newHeight = resizeStart.height,
          newX = resizeStart.elementX,
          newY = resizeStart.elementY;

        // Logic to calculate new dimensions and position based on resize direction
        switch (resizeDirection) {
          case "se":
            newWidth = Math.max(20, resizeStart.width + deltaX);
            newHeight = Math.max(20, resizeStart.height + deltaY);
            break;
          case "sw":
            newWidth = Math.max(20, resizeStart.width - deltaX);
            newHeight = Math.max(20, resizeStart.height + deltaY);
            newX = resizeStart.elementX + deltaX;
            break;
          case "ne":
            newWidth = Math.max(20, resizeStart.width + deltaX);
            newHeight = Math.max(20, resizeStart.height - deltaY);
            newY = resizeStart.elementY + deltaY;
            break;
          case "nw":
            newWidth = Math.max(20, resizeStart.width - deltaX);
            newHeight = Math.max(20, resizeStart.height - deltaY);
            newX = resizeStart.elementX + deltaX;
            newY = resizeStart.elementY + deltaY;
            break;
          case "e":
            newWidth = Math.max(20, resizeStart.width + deltaX);
            break;
          case "w":
            newWidth = Math.max(20, resizeStart.width - deltaX);
            newX = resizeStart.elementX + deltaX;
            break;
          case "n":
            newHeight = Math.max(20, resizeStart.height - deltaY);
            newY = resizeStart.elementY + deltaY;
            break;
          case "s":
            newHeight = Math.max(20, resizeStart.height + deltaY);
            break;
        }

        setIsUpdating(true);
        requestAnimationFrame(() => {
          onUpdate(element.id, {
            position: { x: Math.max(0, newX), y: Math.max(0, newY) },
            size: { width: newWidth, height: newHeight },
          });
          setIsUpdating(false);
        });
      }
    },
    [
      isDragging,
      isResizing,
      resizeDirection,
      dragStart,
      resizeStart,
      element.id,
      onUpdate,
      isEditing,
      isUpdating,
      zoom,
    ]
  );

  // Handles mouse up event to end dragging/resizing.
  const handleMouseUp = useCallback(() => {
    try {
      // CORRECTED LOGIC: Only clear selection info if a drag or resize was in progress.
      if (isDragging || isResizing) {
        logger.log("Mouse up detected, ending drag/resize operation.");
        setSelectionInfo(null); // Hide floating toolbar after drag/resize
      }
      setIsDragging(false);
      setIsResizing(false);
      setResizeDirection(null);
      setIsUpdating(false);
    } catch (error) {
      logger.error("Error in handleMouseUp.", error);
    }
  }, [isDragging, isResizing]); // Dependency array is correct.

  // Effect to add/remove global mouse listeners for performance.
  useEffect(() => {
    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  // Detects text selection changes to show the floating rewrite toolbar.
  const handleSelectionChange = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 2) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (
        elementRef.current &&
        elementRef.current.contains(range.commonAncestorContainer)
      ) {
        setSelectionInfo({ text: selection.toString(), rect });
      }
    } else {
      setSelectionInfo(null);
    }
  }, []);

  // Triggers the text rewrite action from the floating toolbar.
  const handleRewrite = useCallback(() => {
    if (selectionInfo && onRewriteTextSnippet) {
      logger.info("Rewrite action triggered from toolbar.");
      // TODO: The `element` prop needs a `slideId` for this to work correctly.
      // A placeholder is used here to prevent a crash.
      onRewriteTextSnippet(
        element.slideId || "unknown-slide",
        element.id,
        selectionInfo.text
      );
      setSelectionInfo(null); // Hide toolbar after action
    }
  }, [selectionInfo, onRewriteTextSnippet, element.id, element.slideId]);

  // --- Prop-Forwarding Handlers ---
  const handleTextEdit = (newContent: string) => {
    onUpdate(element.id, { content: newContent });
  };

  const handleStyleUpdate = (styleUpdates: any) => {
    onUpdate(element.id, { style: { ...element.style, ...styleUpdates } });
  };

  const handleResizeStart = (
    e: React.MouseEvent,
    direction: ResizeDirection
  ) => {
    try {
      e.stopPropagation();
      e.preventDefault();
      logger.log(`Resize started in direction: ${direction}.`);
      setIsResizing(true);
      setResizeDirection(direction);
      setResizeStart({
        x: e.clientX,
        y: e.clientY,
        width: element.size.width,
        height: element.size.height,
        elementX: element.position.x,
        elementY: element.position.y,
      });
    } catch (error) {
      logger.error("Error in handleResizeStart.", error, { direction });
    }
  };

  // --- Action Button Handlers ---
  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDuplicate(element.id);
  };
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(element.id);
  };
  const handleRotate = (e: React.MouseEvent, angle: number) => {
    e.stopPropagation();
    onUpdate(element.id, { rotation: (element.rotation || 0) + angle });
  };
  const handleResetRotation = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdate(element.id, { rotation: 0 });
  };

  // --- Main Render Logic ---
  const renderContent = () => {
    switch (element.type) {
      case "text":
        return (
          <div
            className={`element-content w-full h-full p-2 ${
              isSelected && isEditing ? "cursor-text" : "cursor-move"
            }`}
            style={{
              fontSize: element.style.fontSize || 16,
              fontWeight: element.style.fontWeight || "normal",
              fontFamily: element.style.fontFamily || "inherit",
              color: element.style.color || "#000000",
              opacity: element.style.opacity || 1,
              textAlign: (element.style.textAlign as any) || "left",
              fontStyle: element.style.fontStyle || "normal",
              textDecoration: element.style.textDecoration || "none",
              overflow: "hidden",
            }}
          >
            {isEditing && isSelected ? (
              <textarea
                value={element.content || ""}
                onChange={(e) => handleTextEdit(e.target.value)}
                onMouseUp={handleSelectionChange} // For text selection
                onKeyUp={handleSelectionChange} // For text selection with keyboard
                className="w-full h-full bg-transparent border-none outline-none resize-none pointer-events-auto"
                style={{
                  fontSize: "inherit",
                  fontWeight: "inherit",
                  fontFamily: "inherit",
                  color: "inherit",
                  textAlign: "inherit",
                  fontStyle: "inherit",
                  textDecoration: "inherit",
                }}
                placeholder="Enter text..."
                onMouseDown={(e) => e.stopPropagation()} // Prevent drag from starting when clicking textarea
              />
            ) : (
              <div className="w-full h-full whitespace-pre-wrap">
                {element.content}
              </div>
            )}
          </div>
        );
      case "image":
        return element.src ? (
          <img
            src={element.src}
            alt={element.description || "Slide image"}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500">
            <div className="text-center">Image Placeholder</div>
          </div>
        );
      case "chart":
        return element.chartConfig ? (
          <ChartRenderer
            config={element.chartConfig}
            width={element.size.width}
            height={element.size.height}
          />
        ) : (
          <div className="w-full h-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <BarChart3 className="w-8 h-8 mx-auto mb-2" />
              <p className="text-sm">Chart Missing Config</p>
            </div>
          </div>
        );
      case "shape":
        const shapeStyle = {
          backgroundColor: element.style.backgroundColor || "transparent",
          borderColor: element.style.borderColor || "#000000",
          borderWidth: element.style.borderWidth || 1,
          borderStyle: "solid" as const,
          opacity: element.style.opacity || 1,
        };
        switch (element.shape) {
          case "rectangle":
            return (
              <div
                className="w-full h-full"
                style={{
                  ...shapeStyle,
                  borderRadius: element.style.borderRadius || 0,
                }}
              />
            );
          case "circle":
            return (
              <div
                className="w-full h-full"
                style={{ ...shapeStyle, borderRadius: "50%" }}
              />
            );
          case "triangle":
            return (
              <div className="w-full h-full">
                <svg
                  viewBox="0 0 100 100"
                  className="w-full h-full"
                  style={{ opacity: element.style.opacity || 1 }}
                >
                  <polygon
                    points="50,10 90,90 10,90"
                    fill={element.style.backgroundColor || "transparent"}
                    stroke={element.style.borderColor || "#000000"}
                    strokeWidth={element.style.borderWidth || 1}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            );
          default:
            return <div className="w-full h-full" style={{ ...shapeStyle }} />;
        }
      default:
        logger.warn(
          `Unknown element type "${(element as any).type}" received.`
        );
        return (
          <div className="w-full h-full bg-red-100 border border-red-500">
            <p className="p-2 text-xs text-red-700">Unknown Element</p>
          </div>
        );
    }
  };

  // Render begins. Wrapped in try-catch to prevent a single broken element from crashing the app.
  try {
    return (
      <motion.div
        ref={elementRef}
        className={`absolute select-none ${
          isSelected && isEditing ? "ring-2 ring-blue-500" : ""
        } ${isDragging || isResizing ? "z-50" : ""}`}
        style={{
          left: element.position.x,
          top: element.position.y,
          width: element.size.width,
          height: element.size.height,
          zIndex: isDragging || isResizing ? 9999 : element.zIndex,
          transformOrigin: "center center",
        }}
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
        onMouseEnter={() => setShowDescription(true)}
        onMouseLeave={() => setShowDescription(false)}
        animate={{
          scale: isDragging || isResizing ? 1.01 : 1,
          rotate: element.rotation || 0,
        }}
        transition={{ duration: 0.1 }}
      >
        {renderContent()}

        {/* Floating toolbar for text rewriting */}
        {selectionInfo && (
          <FloatingToolbar
            rect={selectionInfo.rect}
            onRewrite={handleRewrite}
            onClose={() => setSelectionInfo(null)}
          />
        )}

        {/* Selection Controls and Resize Handles (only visible when selected in editing mode) */}
        {isSelected && isEditing && (
          <>
            {/* Resize Handles */}
            <div
              className="resize-handle absolute bg-blue-500 border-2 border-white rounded-sm cursor-nw-resize"
              style={{ top: -6, left: -6, width: 12, height: 12 }}
              onMouseDown={(e) => handleResizeStart(e, "nw")}
            />
            <div
              className="resize-handle absolute bg-blue-500 border-2 border-white rounded-sm cursor-n-resize"
              style={{
                top: -6,
                left: "50%",
                transform: "translateX(-50%)",
                width: 12,
                height: 12,
              }}
              onMouseDown={(e) => handleResizeStart(e, "n")}
            />
            <div
              className="resize-handle absolute bg-blue-500 border-2 border-white rounded-sm cursor-ne-resize"
              style={{ top: -6, right: -6, width: 12, height: 12 }}
              onMouseDown={(e) => handleResizeStart(e, "ne")}
            />
            <div
              className="resize-handle absolute bg-blue-500 border-2 border-white rounded-sm cursor-e-resize"
              style={{
                top: "50%",
                right: -6,
                transform: "translateY(-50%)",
                width: 12,
                height: 12,
              }}
              onMouseDown={(e) => handleResizeStart(e, "e")}
            />
            <div
              className="resize-handle absolute bg-blue-500 border-2 border-white rounded-sm cursor-se-resize"
              style={{ bottom: -6, right: -6, width: 12, height: 12 }}
              onMouseDown={(e) => handleResizeStart(e, "se")}
            />
            <div
              className="resize-handle absolute bg-blue-500 border-2 border-white rounded-sm cursor-s-resize"
              style={{
                bottom: -6,
                left: "50%",
                transform: "translateX(-50%)",
                width: 12,
                height: 12,
              }}
              onMouseDown={(e) => handleResizeStart(e, "s")}
            />
            <div
              className="resize-handle absolute bg-blue-500 border-2 border-white rounded-sm cursor-sw-resize"
              style={{ bottom: -6, left: -6, width: 12, height: 12 }}
              onMouseDown={(e) => handleResizeStart(e, "sw")}
            />
            <div
              className="resize-handle absolute bg-blue-500 border-2 border-white rounded-sm cursor-w-resize"
              style={{
                top: "50%",
                left: -6,
                transform: "translateY(-50%)",
                width: 12,
                height: 12,
              }}
              onMouseDown={(e) => handleResizeStart(e, "w")}
            />

            {/* Contextual Action Buttons Toolbar */}
            <div
              className="absolute left-0 flex space-x-1 bg-white rounded-md shadow-lg p-1 border"
              style={{ top: -48 }}
            >
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2"
                onClick={handleDuplicate}
                title="Duplicate"
              >
                <Copy className="w-3 h-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2"
                onClick={(e) => handleRotate(e, -15)}
                title="Rotate -15°"
              >
                <RotateCcw className="w-3 h-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2"
                onClick={(e) => handleRotate(e, 15)}
                title="Rotate +15°"
              >
                <RotateCw className="w-3 h-3" />
              </Button>
              {element.rotation !== 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 px-2"
                  onClick={handleResetRotation}
                  title="Reset rotation"
                >
                  <Undo2 className="w-3 h-3" />
                </Button>
              )}

              {/* Style Popover for shapes */}
              {element.type === "shape" && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2"
                      title="Style properties"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Palette className="w-3 h-3" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-80"
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    <div className="space-y-4">
                      <h4 className="font-medium">Shape Properties</h4>
                      <div className="space-y-2">
                        <Label className="text-sm">Fill Color</Label>
                        <div className="flex items-center space-x-2">
                          <Input
                            type="color"
                            value={element.style.backgroundColor || "#ffffff"}
                            onChange={(e) =>
                              handleStyleUpdate({
                                backgroundColor: e.target.value,
                              })
                            }
                            className="w-12 h-8"
                          />
                          <Input
                            type="text"
                            value={element.style.backgroundColor || "#ffffff"}
                            onChange={(e) =>
                              handleStyleUpdate({
                                backgroundColor: e.target.value,
                              })
                            }
                            className="flex-1"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm">Stroke Color</Label>
                        <div className="flex items-center space-x-2">
                          <Input
                            type="color"
                            value={element.style.borderColor || "#000000"}
                            onChange={(e) =>
                              handleStyleUpdate({ borderColor: e.target.value })
                            }
                            className="w-12 h-8"
                          />
                          <Input
                            type="text"
                            value={element.style.borderColor || "#000000"}
                            onChange={(e) =>
                              handleStyleUpdate({ borderColor: e.target.value })
                            }
                            className="flex-1"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm">
                          Stroke Width: {element.style.borderWidth || 1}px
                        </Label>
                        <Slider
                          value={[element.style.borderWidth || 1]}
                          onValueChange={(v) =>
                            handleStyleUpdate({ borderWidth: v[0] })
                          }
                          max={20}
                          min={0}
                          step={1}
                        />
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2 text-red-600 hover:bg-red-100 hover:text-red-700"
                onClick={handleDelete}
                title="Delete"
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </>
        )}

        {/* Tooltip for element description */}
        <ElementDescriptionTooltip
          description={element.description}
          isVisible={
            showDescription &&
            !isSelected &&
            isEditing &&
            !isDragging &&
            !isResizing
          }
        />
      </motion.div>
    );
  } catch (error) {
    logger.error(
      "A critical error occurred during the render of the element.",
      error,
      { element }
    );
    // Fallback UI to prevent application crash
    return (
      <div
        style={{
          left: element.position.x,
          top: element.position.y,
          width: element.size.width,
          height: element.size.height,
        }}
        className="absolute border-2 border-dashed border-red-500 bg-red-100 flex items-center justify-center p-2"
      >
        <p className="text-xs text-red-700 text-center">
          Error rendering element.
        </p>
      </div>
    );
  }
}
