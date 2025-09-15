import type{ SlideDeck, Template, SlideElement } from '../types';

// Type definitions for export libraries
declare global {
  interface Window {
    jsPDF: any;
    PptxGenJS: any;
    html2canvas: any;
    jspdf?: {
      jsPDF: any;
    };
  }
}

// Export format types
export type ExportFormat = 'pdf' | 'powerpoint' | 'html';

// Constants for consistent layouts across all export formats
const SLIDE_DIMENSIONS = {
  width: 10, // inches for PowerPoint
  height: 5.625, // inches for PowerPoint (16:9 aspect ratio)
  pixelWidth: 800, // pixels for web/PDF
  pixelHeight: 450 // pixels for web/PDF
};

// Coordinate conversion utilities
const convertPixelsToInches = (pixels: number, isWidth: boolean = true): number => {
  const slidePixelDimension = isWidth ? SLIDE_DIMENSIONS.pixelWidth : SLIDE_DIMENSIONS.pixelHeight;
  const slideInchDimension = isWidth ? SLIDE_DIMENSIONS.width : SLIDE_DIMENSIONS.height;
  
  // Convert pixel position to proportional position on slide
  const proportion = pixels / slidePixelDimension;
  return proportion * slideInchDimension;
};

// const convertPixelsToPercent = (pixels: number, isWidth: boolean = true): number => {
//   const slidePixelDimension = isWidth ? SLIDE_DIMENSIONS.pixelWidth : SLIDE_DIMENSIONS.pixelHeight;
//   return (pixels / slidePixelDimension) * 100;
// };

// Load external libraries dynamically with fallback URLs
const loadScript = (src: string, fallbackSrc?: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`) || (fallbackSrc && document.querySelector(`script[src="${fallbackSrc}"]`))) {
      resolve();
      return;
    }
    
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => {
      if (fallbackSrc) {
        const fallbackScript = document.createElement('script');
        fallbackScript.src = fallbackSrc;
        fallbackScript.onload = () => resolve();
        fallbackScript.onerror = reject;
        document.head.appendChild(fallbackScript);
      } else {
        reject(new Error(`Failed to load script: ${src}`));
      }
    };
    document.head.appendChild(script);
  });
};

const loadLibraries = async () => {
  try {
    // Load color fix first
    const colorFixScript = document.createElement('script');
    colorFixScript.textContent = `
      // Quick fix for oklch color issues in export
      (function() {
        const style = document.createElement('style');
        style.textContent = \`
          [data-export-container] * {
            --foreground: #1f2937 !important;
            --background: #ffffff !important;
            --primary: #3b82f6 !important;
            --secondary: #6b7280 !important;
            --muted: #f3f4f6 !important;
            --border: #e5e7eb !important;
            --ring: #3b82f6 !important;
            --chart-1: #e76f51 !important;
            --chart-2: #2a9d8f !important;
            --chart-3: #264653 !important;
            --chart-4: #e9c46a !important;
            --chart-5: #f4a261 !important;
          }
          [data-export-container] {
            color: #1f2937 !important;
            background-color: #ffffff !important;
          }
          [data-export-container] [style*="oklch"] {
            color: #1f2937 !important;
          }
        \`;
        document.head.appendChild(style);
        
        window.markAsExportContainer = function(element) {
          element.setAttribute('data-export-container', 'true');
        };
      })();
    `;
    document.head.appendChild(colorFixScript);
    
    await Promise.all([
      loadScript(
        'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
        'https://unpkg.com/html2canvas@1.4.1/dist/html2canvas.min.js'
      ),
      loadScript(
        'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
        'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js'
      ),
      loadScript(
        'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',
        'https://unpkg.com/pptxgenjs@3.12.0/dist/pptxgen.bundle.js'
      )
    ]);
    
    // Wait a bit for libraries to initialize
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Verify libraries are loaded with retry mechanism
    let retries = 0;
    const maxRetries = 3;
    
    while (retries < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 100 * (retries + 1)));
      
      const htmlCanvasLoaded = !!window.html2canvas;
      const jsPDFLoaded = !!(window.jsPDF || (window as any).jspdf?.jsPDF);
      const pptxLoaded = !!window.PptxGenJS;
      
      if (htmlCanvasLoaded && jsPDFLoaded && pptxLoaded) {
        break;
      }
      
      retries++;
      
      if (retries === maxRetries) {
        const missing = [];
        if (!htmlCanvasLoaded) missing.push('html2canvas');
        if (!jsPDFLoaded) missing.push('jsPDF');
        if (!pptxLoaded) missing.push('PptxGenJS');
        throw new Error(`Libraries failed to load: ${missing.join(', ')}`);
      }
    }
    
  } catch (error) {
    console.error('Failed to load export libraries:', error);
    throw new Error('Failed to load required libraries for export');
  }
};

// Enhanced color conversion function
const convertColorToHex = (color: string): string => {
  if (!color) return '#000000';
  
  // Handle hex colors
  if (color.startsWith('#')) {
    return color.length === 7 ? color : color + 'FF'; // Ensure full hex
  }
  
  // Handle oklch and CSS variables
  if (color.includes('oklch') || color.includes('var(')) {
    return convertOklchToHex(color);
  }
  
  // Handle rgb/rgba colors
  if (color.startsWith('rgb')) {
    const matches = color.match(/\d+/g);
    if (matches && matches.length >= 3) {
      const r = parseInt(matches[0]).toString(16).padStart(2, '0');
      const g = parseInt(matches[1]).toString(16).padStart(2, '0');
      const b = parseInt(matches[2]).toString(16).padStart(2, '0');
      return `#${r}${g}${b}`;
    }
  }
  
  // Handle named colors - basic set
  const namedColors: { [key: string]: string } = {
    'black': '#000000',
    'white': '#ffffff',
    'red': '#ff0000',
    'green': '#008000',
    'blue': '#0000ff',
    'yellow': '#ffff00',
    'cyan': '#00ffff',
    'magenta': '#ff00ff',
    'silver': '#c0c0c0',
    'gray': '#808080',
    'grey': '#808080',
    'maroon': '#800000',
    'olive': '#808000',
    'lime': '#00ff00',
    'aqua': '#00ffff',
    'teal': '#008080',
    'navy': '#000080',
    'fuchsia': '#ff00ff',
    'purple': '#800080'
  };
  
  if (namedColors[color.toLowerCase()]) {
    return namedColors[color.toLowerCase()];
  }
  
  return '#000000'; // Default fallback
};

// Color conversion utilities for html2canvas compatibility
const convertOklchToHex = (oklchValue: string): string => {
  // Handle CSS custom properties
  if (oklchValue.startsWith('var(')) {
    // Extract the variable name and look up common ones
    const varName = oklchValue.match(/var\((--[\w-]+)\)/)?.[1];
    const commonVars: { [key: string]: string } = {
      '--foreground': '#1f2937',
      '--background': '#ffffff',
      '--primary': '#3b82f6',
      '--secondary': '#6b7280',
      '--muted': '#f3f4f6',
      '--border': '#e5e7eb',
      '--ring': '#3b82f6',
      '--chart-1': '#e76f51',
      '--chart-2': '#2a9d8f',
      '--chart-3': '#264653',
      '--chart-4': '#e9c46a',
      '--chart-5': '#f4a261'
    };
    
    if (varName && commonVars[varName]) {
      return commonVars[varName];
    }
  }
  
  // Map common oklch values used in our app to hex equivalents
  const colorMap: { [key: string]: string } = {
    'oklch(0.145 0 0)': '#252525',           // Dark foreground
    'oklch(0.985 0 0)': '#fafafa',           // Light background
    'oklch(1 0 0)': '#ffffff',               // White
    'oklch(0.95 0.0058 264.53)': '#f1f1f4',  // Light secondary
    'oklch(0.708 0 0)': '#b5b5b5',           // Medium gray
    'oklch(0.646 0.222 41.116)': '#e76f51',  // Chart color 1
    'oklch(0.6 0.118 184.704)': '#2a9d8f',   // Chart color 2
    'oklch(0.398 0.07 227.392)': '#264653',  // Chart color 3
    'oklch(0.828 0.189 84.429)': '#e9c46a',  // Chart color 4
    'oklch(0.769 0.188 70.08)': '#f4a261',   // Chart color 5
    'oklch(0.269 0 0)': '#454545',           // Dark secondary
    'oklch(0.922 0 0)': '#ebebeb',           // Light border
    'oklch(0.205 0 0)': '#353535',           // Dark accent
    'oklch(0.488 0.243 264.376)': '#7c3aed', // Purple
    'oklch(0.696 0.17 162.48)': '#10b981',   // Green
    'oklch(0.627 0.265 303.9)': '#ec4899',   // Pink
    'oklch(0.645 0.246 16.439)': '#f59e0b'   // Amber
  };
  
  // Handle exact matches
  if (colorMap[oklchValue]) {
    return colorMap[oklchValue];
  }
  
  // Handle oklch functions with regex
  const oklchMatch = oklchValue.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)\)/);
  if (oklchMatch) {
    const [, l, c] = oklchMatch.map(Number);
    
    // Simple conversion to approximate hex values
    if (c === 0) {
      // Grayscale
      const gray = Math.round(l * 255);
      const hex = gray.toString(16).padStart(2, '0');
      return `#${hex}${hex}${hex}`;
    } else {
      // Colored - use rough approximations based on lightness
      if (l > 0.8) return '#f3f4f6'; // Very light
      if (l > 0.6) return '#9ca3af'; // Light
      if (l > 0.4) return '#6b7280'; // Medium
      if (l > 0.2) return '#374151'; // Dark
      return '#1f2937'; // Very dark
    }
  }
  
  // If no conversion possible, return a safe default
  if (oklchValue.includes('oklch') || oklchValue.includes('var(')) {
    return '#374151'; // Safe gray fallback
  }
  
  return oklchValue;
};

// Enhanced PowerPoint Export with Accurate Layout Conversion
const convertElementToPptxElement = (element: SlideElement): any => {
  // Extract position and size values, handling string values with 'px' suffix
  const left = parseFloat((element.position.x || 0).toString().replace('px', '')) || 0;
  const top = parseFloat((element.position.y || 0).toString().replace('px', '')) || 0;
  const width = parseFloat((element.size.width || 100).toString().replace('px', '')) || 100;
  const height = parseFloat((element.size.height || 50).toString().replace('px', '')) || 50;

  // Convert to PowerPoint coordinates (inches)
  const pptxLeft = convertPixelsToInches(left, true);
  const pptxTop = convertPixelsToInches(top, false);
  const pptxWidth = convertPixelsToInches(width, true);
  const pptxHeight = convertPixelsToInches(height, false);

  // Base element properties for all types
  const baseElement = {
    x: pptxLeft,
    y: pptxTop,
    w: pptxWidth,
    h: pptxHeight
  };

  switch (element.type) {
    case 'text':
      return {
        ...baseElement,
        text: element.content || 'Text',
        options: {
          fontSize: Math.max(8, Math.min(72, (parseFloat(element.style?.fontSize?.toString().replace('px', '') || '16') * 0.75))), // Convert px to pt
          color: convertColorToHex(element.style?.color || '#000000').replace('#', ''),
          fontFace: element.style?.fontFamily || 'Arial',
          bold: element.style?.fontWeight === 'bold' || element.style?.fontWeight === '600' || element.style?.fontWeight === '700',
          italic: element.style?.fontStyle === 'italic',
          align: element.style?.textAlign || 'left',
          valign: 'top',
          wrap: true,
          autoFit: false
        }
      };

    case 'shape':
      const shapeType = element.shape || 'rectangle';
      let pptxShape = 'rect';
      
      switch (shapeType) {
        case 'circle':
          pptxShape = 'ellipse';
          break;
        case 'triangle':
          pptxShape = 'triangle';
          break;
        case 'arrow':
          pptxShape = 'rightArrow';
          break;
        case 'star':
          pptxShape = 'star5';
          break;
        case 'rectangle':
        default:
          pptxShape = 'rect';
      }

      return {
        ...baseElement,
        shape: pptxShape,
        options: {
          fill: { color: convertColorToHex(element.style?.backgroundColor || '#3B82F6').replace('#', '') },
          line: {
            color: convertColorToHex(element.style?.borderColor ?? '#1F2937').replace('#', ''),
            width: parseFloat(element.style?.borderWidth?.toString().replace('px', '') || '1') * 0.75
          }
        }
      };

    case 'image':
      return {
        ...baseElement,
        image: {
          path: (element as any).src || (element as any).url || '',
          sizing: {
            type: 'contain',
            w: pptxWidth,
            h: pptxHeight
          }
        }
      };

    case 'chart':
      // For charts, we'll use an image representation
      return {
        ...baseElement,
        image: {
          data: (element as any).chartImageData || '', // This should be set during chart conversion
          sizing: {
            type: 'contain',
            w: pptxWidth,
            h: pptxHeight
          }
        }
      };

    default:
      // Fallback for unknown element types
      return {
        ...baseElement,
        text: element.content || `${element.type} element`,
        options: {
          fontSize: 12,
          color: '363636',
          fontFace: 'Arial',
          align: 'center',
          valign: 'middle'
        }
      };
  }
};

// Enhanced PowerPoint Export Function
export const exportToPowerPoint = async (
  deck: SlideDeck, 
  template: Template, 
  onProgress?: (progress: number) => void
): Promise<void> => {
  try {
    console.log('Starting PowerPoint export...');
    onProgress?.(10);

    // Load required libraries
    await loadLibraries();
    onProgress?.(20);

    // Initialize PptxGenJS
    const pptx = new window.PptxGenJS();
    
    // Set slide size to match our standard dimensions
    pptx.defineLayout({ 
      name: 'LAYOUT_16x9', 
      width: SLIDE_DIMENSIONS.width, 
      height: SLIDE_DIMENSIONS.height 
    });
    pptx.layout = 'LAYOUT_16x9';

    onProgress?.(30);
    
    // Process each slide
    for (let i = 0; i < deck.slides.length; i++) {
      const slide = deck.slides[i];
      console.log(`Processing slide ${i + 1}/${deck.slides.length}`);
      
      // Add slide to presentation
      const pptxSlide = pptx.addSlide();
      
      // Set slide background
      const bgColor = convertColorToHex(
        slide.background?.value || 
        template.colors.background || 
        '#ffffff'
      ).replace('#', '');
      pptxSlide.background = { fill: bgColor };

      // Process chart elements first to convert them to images
      const processedElements = await Promise.all(
        (slide.elements || []).map(async (element: SlideElement) => {
          if (element.type === 'chart' && element.chartConfig) {
            try {
              const chartWidth = parseFloat(element.size.width.toString().replace('px', '')) || 400;
              const chartHeight = parseFloat(element.size.height.toString().replace('px', '')) || 300;
              const chartImageData = await chartToPNG(element.chartConfig, chartWidth, chartHeight);
              return { ...element, chartImageData };
            } catch (error) {
              console.error('Error converting chart to PNG:', error);
              return element;
            }
          }
          return element;
        })
      );

      // Add elements to slide
      processedElements.forEach((element: SlideElement) => {
        try {
          const pptxElement = convertElementToPptxElement(element);
          
          if (element.type === 'text') {
            pptxSlide.addText(pptxElement.text, {
              x: pptxElement.x,
              y: pptxElement.y,
              w: pptxElement.w,
              h: pptxElement.h,
              ...pptxElement.options
            });
          } else if (element.type === 'shape') {
            pptxSlide.addShape(pptxElement.shape, {
              x: pptxElement.x,
              y: pptxElement.y,
              w: pptxElement.w,
              h: pptxElement.h,
              ...pptxElement.options
            });
          } else if (element.type === 'image') {
            if (pptxElement.image.path || pptxElement.image.data) {
              pptxSlide.addImage({
                x: pptxElement.x,
                y: pptxElement.y,
                w: pptxElement.w,
                h: pptxElement.h,
                ...(pptxElement.image.path ? { path: pptxElement.image.path } : { data: pptxElement.image.data })
              });
            }
          } else if (element.type === 'chart' && (element as any).chartImageData) {
            pptxSlide.addImage({
              x: pptxElement.x,
              y: pptxElement.y,
              w: pptxElement.w,
              h: pptxElement.h,
              data: (element as any).chartImageData
            });
          }
        } catch (error) {
          console.error(`Error adding element to slide ${i + 1}:`, error);
          // Add error placeholder
          pptxSlide.addText(`Error: ${element.type} element`, {
            x: convertPixelsToInches(parseFloat((element.position.x || 0).toString().replace('px', '')) || 0, true),
            y: convertPixelsToInches(parseFloat((element.position.y || 0).toString().replace('px', '')) || 0, false),
            w: convertPixelsToInches(parseFloat((element.size.width || 100).toString().replace('px', '')) || 100, true),
            h: convertPixelsToInches(parseFloat((element.size.height || 50).toString().replace('px', '')) || 50, false),
            fontSize: 12,
            color: 'FF0000',
            fontFace: 'Arial'
          });
        }
      });

      // Update progress
      const slideProgress = 30 + ((i + 1) / deck.slides.length) * 60;
      onProgress?.(slideProgress);
    }

    onProgress?.(90);

    // Generate and download the file
    const fileName = `${deck.title || 'Presentation'}.pptx`;
    await pptx.writeFile({ fileName });
    
    onProgress?.(100);
    console.log('PowerPoint export completed successfully');
    
  } catch (error) {
    console.error('PowerPoint export failed:', error);
    throw new Error(`Failed to export PowerPoint: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Create a safe color palette for charts
const getSafeChartColors = (): string[] => {
  return [
    '#e76f51', // Warm red-orange
    '#2a9d8f', // Teal
    '#264653', // Dark green
    '#e9c46a', // Yellow
    '#f4a261', // Orange
    '#e63946', // Red
    '#457b9d', // Blue
    '#1d3557', // Navy
    '#f1faee', // Off-white
    '#a8dadc'  // Light blue
  ];
};

// Convert chart to PNG image for export
const chartToPNG = async (chartConfig: any, width: number = 400, height: number = 300): Promise<string> => {
  try {
    console.log('Converting chart to PNG:', chartConfig.type);
    
    // Create a temporary container for chart rendering
    const chartContainer = document.createElement('div');
    chartContainer.style.position = 'fixed';
    chartContainer.style.left = '0';
    chartContainer.style.top = '0';
    chartContainer.style.width = `${width}px`;
    chartContainer.style.height = `${height}px`;
    chartContainer.style.zIndex = '20000';
    chartContainer.style.visibility = 'hidden';
    chartContainer.style.backgroundColor = 'white';
    chartContainer.style.border = '1px solid #ddd';
    chartContainer.style.borderRadius = '8px';
    chartContainer.style.overflow = 'hidden';
    
    document.body.appendChild(chartContainer);
    
    // Mark as export container to apply color fixes
    if ((window as any).markAsExportContainer) {
      (window as any).markAsExportContainer(chartContainer);
    }

    // Create chart component
    const chartComponent = await createChartComponent(chartConfig, width, height);
    chartContainer.appendChild(chartComponent);
    
    // Force layout and wait for rendering
    chartContainer.offsetHeight;
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Make visible for capture
    chartContainer.style.visibility = 'visible';
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Capture as canvas
    const canvas = await window.html2canvas(chartContainer, {
      width: width,
      height: height,
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      foreignObjectRendering: false,
      logging: false
    });
    
    // Convert to PNG data URL
    const pngDataUrl = canvas.toDataURL('image/png', 0.95);
    
    // Cleanup
    document.body.removeChild(chartContainer);
    
    console.log('Chart PNG conversion successful, data length:', pngDataUrl.length);
    return pngDataUrl;
    
  } catch (error) {
    console.error('Error converting chart to PNG:', error);
    
    // Create fallback image
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = width * 2; // 2x for retina
    fallbackCanvas.height = height * 2;
    const ctx = fallbackCanvas.getContext('2d');
    
    if (ctx) {
      ctx.scale(2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#ddd';
      ctx.strokeRect(0, 0, width, height);
      ctx.fillStyle = '#666666';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Chart', width / 2, height / 2 - 10);
      ctx.font = '12px Arial';
      ctx.fillText(`(${chartConfig.type})`, width / 2, height / 2 + 10);
    }
    
    return fallbackCanvas.toDataURL('image/png', 0.95);
  }
};

// Create a React chart component for export
const createChartComponent = async (chartConfig: any, width: number, height: number): Promise<HTMLElement> => {
  const { data, type, title, yAxisKeys, xAxisKey, colors} = chartConfig;
  
  // Use safe colors instead of potentially problematic CSS custom properties
  const safeColors = getSafeChartColors();
  const chartColors = colors?.map((color: string, index: number) => {
    if (color.includes('oklch') || color.includes('var(')) {
      return safeColors[index % safeColors.length];
    }
    return color;
  }) || safeColors;
  
  if (!data || data.length === 0) {
    const container = document.createElement('div');
    container.innerHTML = `
      <div style="width: ${width}px; height: ${height}px; display: flex; align-items: center; justify-content: center; background: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb;">
        <div style="text-align: center; color: #6b7280;">
          <div style="font-size: 16px; margin-bottom: 5px;">No Data</div>
          <div style="font-size: 12px;">${type} chart</div>
        </div>
      </div>
    `;
    return container;
  }

  // Create a proper chart using Canvas/SVG
  const container = document.createElement('div');
  container.style.width = `${width}px`;
  container.style.height = `${height}px`;
  container.style.background = '#ffffff';
  container.style.border = '1px solid #e5e7eb';
  container.style.borderRadius = '8px';
  container.style.padding = '20px';
  container.style.boxSizing = 'border-box';

  // Create title if present
  if (title) {
    const titleDiv = document.createElement('div');
    titleDiv.style.textAlign = 'center';
    titleDiv.style.fontSize = '16px';
    titleDiv.style.fontWeight = '600';
    titleDiv.style.marginBottom = '20px';
    titleDiv.style.color = '#111827';
    titleDiv.textContent = title;
    container.appendChild(titleDiv);
  }

  // Create chart area
  const chartArea = document.createElement('div');
  const chartHeight = height - (title ? 120 : 80);
  const chartWidth = width - 40;
  
  chartArea.style.width = `${chartWidth}px`;
  chartArea.style.height = `${chartHeight}px`;
  chartArea.style.position = 'relative';

  // Create SVG for the chart
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', chartWidth.toString());
  svg.setAttribute('height', chartHeight.toString());
  svg.setAttribute('viewBox', `0 0 ${chartWidth} ${chartHeight}`);
  
  // Create a simple visualization based on chart type
  switch (type) {
    case 'bar':
      createBarChart(svg, data, xAxisKey, yAxisKeys, chartColors, chartWidth, chartHeight);
      break;
    case 'line':
      createLineChart(svg, data, xAxisKey, yAxisKeys, chartColors, chartWidth, chartHeight);
      break;
    case 'pie':
      createPieChart(svg, data, yAxisKeys[0], chartColors, chartWidth, chartHeight);
      break;
    default:
      // Fallback to bar chart
      createBarChart(svg, data, xAxisKey, yAxisKeys, chartColors, chartWidth, chartHeight);
  }

  chartArea.appendChild(svg);
  container.appendChild(chartArea);
  
  return container;
};

// Simple bar chart renderer
const createBarChart = (svg: SVGElement, data: any[], xKey: string, yKeys: string[], colors: string[], width: number, height: number) => {
  const margin = { top: 20, right: 30, bottom: 40, left: 40 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  
  // Find max value for scaling
  const maxValue = Math.max(...data.flatMap(d => yKeys.map(key => d[key] || 0)));
  const barWidth = chartWidth / data.length * 0.8;
  const barSpacing = chartWidth / data.length * 0.2;
  
  data.forEach((d, i) => {
    yKeys.forEach((yKey, keyIndex) => {
      const value = d[yKey] || 0;
      const barHeight = (value / maxValue) * chartHeight;
      const x = margin.left + i * (barWidth + barSpacing) + keyIndex * (barWidth / yKeys.length);
      const y = margin.top + chartHeight - barHeight;
      
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x.toString());
      rect.setAttribute('y', y.toString());
      rect.setAttribute('width', (barWidth / yKeys.length).toString());
      rect.setAttribute('height', barHeight.toString());
      rect.setAttribute('fill', colors[keyIndex % colors.length]);
      svg.appendChild(rect);
    });
    
    // Add x-axis labels
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', (margin.left + i * (barWidth + barSpacing) + barWidth / 2).toString());
    text.setAttribute('y', (height - 10).toString());
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '12');
    text.setAttribute('fill', '#666');
    text.textContent = d[xKey];
    svg.appendChild(text);
  });
};

// Simple line chart renderer
const createLineChart = (svg: SVGElement, data: any[], xKey: string, yKeys: string[], colors: string[], width: number, height: number) => {
  const margin = { top: 20, right: 30, bottom: 40, left: 40 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  
  const maxValue = Math.max(...data.flatMap(d => yKeys.map(key => d[key] || 0)));
  
  yKeys.forEach((yKey, keyIndex) => {
    const points = data.map((d, i) => {
      const x = margin.left + (i / (data.length - 1)) * chartWidth;
      const y = margin.top + chartHeight - ((d[yKey] || 0) / maxValue) * chartHeight;
      return `${x},${y}`;
    }).join(' ');
    
    const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    polyline.setAttribute('points', points);
    polyline.setAttribute('fill', 'none');
    polyline.setAttribute('stroke', colors[keyIndex % colors.length]);
    polyline.setAttribute('stroke-width', '2');
    svg.appendChild(polyline);
    
    // Add dots
    data.forEach((d, i) => {
      const x = margin.left + (i / (data.length - 1)) * chartWidth;
      const y = margin.top + chartHeight - ((d[yKey] || 0) / maxValue) * chartHeight;
      
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x.toString());
      circle.setAttribute('cy', y.toString());
      circle.setAttribute('r', '3');
      circle.setAttribute('fill', colors[keyIndex % colors.length]);
      svg.appendChild(circle);
    });
  });
  
  // Add x-axis labels
  data.forEach((d, i) => {
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', (margin.left + (i / (data.length - 1)) * chartWidth).toString());
    text.setAttribute('y', (height - 10).toString());
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '12');
    text.setAttribute('fill', '#666');
    text.textContent = d[xKey];
    svg.appendChild(text);
  });
};

// Simple pie chart renderer
const createPieChart = (svg: SVGElement, data: any[], valueKey: string, colors: string[], width: number, height: number) => {
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 3;
  
  const total = data.reduce((sum, d) => sum + (d[valueKey] || 0), 0);
  let currentAngle = 0;
  
  data.forEach((d, i) => {
    const value = d[valueKey] || 0;
    const angle = (value / total) * 2 * Math.PI;
    
    const x1 = centerX + radius * Math.cos(currentAngle);
    const y1 = centerY + radius * Math.sin(currentAngle);
    const x2 = centerX + radius * Math.cos(currentAngle + angle);
    const y2 = centerY + radius * Math.sin(currentAngle + angle);
    
    const largeArcFlag = angle > Math.PI ? 1 : 0;
    
    const pathData = [
      `M ${centerX} ${centerY}`,
      `L ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      'Z'
    ].join(' ');
    
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathData);
    path.setAttribute('fill', colors[i % colors.length]);
    path.setAttribute('stroke', '#ffffff');
    path.setAttribute('stroke-width', '2');
    svg.appendChild(path);
    
    currentAngle += angle;
  });
};

// Get background style for slides with oklch color conversion
const getBackgroundStyle = (slide: any, template: Template) => {
  if (slide.background) {
    if (slide.background.type === 'gradient') {
      // Convert gradient colors if needed
      let gradientValue = slide.background.value;
      if (gradientValue.includes('oklch')) {
        gradientValue = 'linear-gradient(45deg, #f0f9ff, #e0f2fe)'; // Safe fallback
      }
      return { background: gradientValue };
    } else if (slide.background.type === 'image') {
      return { backgroundImage: `url(${slide.background.value})` };
    } else {
      return { backgroundColor: convertColorToHex(slide.background.value) };
    }
  }
  
  if (template.colors.background.includes('gradient')) {
    // Convert template gradient if needed
    let templateBg = template.colors.background;
    if (templateBg.includes('oklch')) {
      templateBg = 'linear-gradient(45deg, #f0f9ff, #e0f2fe)'; // Safe fallback
    }
    return { background: templateBg };
  } else {
    return { backgroundColor: convertColorToHex(template.colors.background) };
  }
};

// Render slide content for export
const renderSlideForExport = (slide: any): string => {
  const elements = slide.elements || [];
  
  return elements.map((element: SlideElement) => {
    const left = parseFloat((element.position.x || 0).toString().replace('px', '')) || 0;
    const top = parseFloat((element.position.y || 0).toString().replace('px', '')) || 0;
    const width = parseFloat((element.size.width || 100).toString().replace('px', '')) || 100;
    const height = parseFloat((element.size.height || 50).toString().replace('px', '')) || 50;
    const baseStyle = `
      position: absolute;
      left: ${left}px;
      top: ${top}px;
      width: ${width}px;
      height: ${height}px;
      z-index: ${element.zIndex || 1};
    `;
    
    switch (element.type) {
      case 'text':
        return `
          <div style="${baseStyle}
            color: ${convertColorToHex(element.style?.color || '#000000')};
            font-size: ${element.style?.fontSize || '16px'};
            font-family: ${element.style?.fontFamily || 'Arial'};
            font-weight: ${element.style?.fontWeight || 'normal'};
            font-style: ${element.style?.fontStyle || 'normal'};
            text-align: ${element.style?.textAlign || 'left'};
            display: flex;
            padding: 4px;
          ">
            ${element.content || 'Text'}
          </div>
        `;
        
      case 'shape':
        const backgroundColor = convertColorToHex(element.style?.backgroundColor  || '#3B82F6');
        const borderColor = convertColorToHex(element.style?.borderColor  || '#1F2937');
        const borderWidth = element.style?.borderWidth  || '1px';
        
        if (element.shape === 'circle') {
          return `
            <div style="${baseStyle}
              background-color: ${backgroundColor};
              border: ${borderWidth} solid ${borderColor};
              border-radius: 50%;
            ">
            </div>
          `;
        } else if (element.shape === 'triangle') {
          return `
            <div style="${baseStyle} display: flex; align-items: center; justify-content: center;">
              <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
                <polygon points="50,10 90,90 10,90" 
                  fill="${backgroundColor}" 
                  stroke="${borderColor}" 
                  stroke-width="${borderWidth}" />
              </svg>
            </div>
          `;
        } else if (element.shape === 'arrow') {
          return `
            <div style="${baseStyle} display: flex; align-items: center; justify-content: center;">
              <svg viewBox="0 0 100 40" style="width: 100%; height: 100%;">
                <polygon points="0,15 70,15 70,5 100,20 70,35 70,25 0,25" 
                  fill="${backgroundColor}" 
                  stroke="${borderColor}" 
                  stroke-width="${borderWidth}" />
              </svg>
            </div>
          `;
        } else if (element.shape === 'star') {
          return `
            <div style="${baseStyle} display: flex; align-items: center; justify-content: center;">
              <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
                <polygon points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" 
                  fill="${backgroundColor}" 
                  stroke="${borderColor}" 
                  stroke-width="${borderWidth}" />
              </svg>
            </div>
          `;
        } else {
          // Rectangle (default)
          return `
            <div style="${baseStyle}
              background-color: ${backgroundColor};
              border: ${borderWidth} solid ${borderColor};
            ">
            </div>
          `;
        }
        
      case 'image':
        const src = (element as any).src || (element as any).url || '';
        return `
          <img src="${src}" style="${baseStyle}
            object-fit: contain;
            border-radius: 4px;
          " alt="Slide image" />
        `;
        
      case 'chart':
        return `
          <div style="${baseStyle}
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #6b7280;
            font-size: 14px;
          ">
            Chart Placeholder
          </div>
        `;
        
      default:
        return `
          <div style="${baseStyle}
            background: #f3f4f6;
            border: 1px solid #d1d5db;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #6b7280;
            font-size: 12px;
          ">
            ${element.type}
          </div>
        `;
    }
  }).join('');
};

// Utility function to create a temporary slide renderer
const createSlideRenderer = async (slide: any, template: Template): Promise<HTMLElement> => {
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '50px';
  container.style.top = '50px';
  container.style.width = `${SLIDE_DIMENSIONS.pixelWidth}px`;
  container.style.height = `${SLIDE_DIMENSIONS.pixelHeight}px`;
  container.style.overflow = 'hidden';
  container.style.zIndex = '25000';
  container.style.pointerEvents = 'none';
  container.style.visibility = 'hidden';
  container.style.opacity = '0';
  container.style.border = '1px solid transparent';
  container.style.boxSizing = 'border-box';
  
  // Apply background
  const backgroundStyle = getBackgroundStyle(slide, template);
  Object.assign(container.style, backgroundStyle);
  
  // Ensure white background if no background is set
  if (!container.style.backgroundColor && !container.style.background && !container.style.backgroundImage) {
    container.style.backgroundColor = '#ffffff';
  }
  
  document.body.appendChild(container);
  
  // Mark as export container to apply color fixes
  if ((window as any).markAsExportContainer) {
    (window as any).markAsExportContainer(container);
  }
  
  console.log(`Rendering slide content for export: ${slide.elements?.length || 0} elements`);
  
  // Render slide content
  try {
    const slideHTML = renderSlideForExport(slide);
    container.innerHTML = slideHTML;
    
    // Force layout multiple times
    container.offsetHeight;
    container.offsetWidth;
    
    // Wait for any images or content to load
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check for charts and wait longer if needed
    const hasCharts = slide.elements?.some((el: any) => el.type === 'chart');
    if (hasCharts) {
      console.log('Slide contains charts, waiting additional time for rendering...');
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
    
    // Final layout flush
    container.offsetHeight;
    
  } catch (error) {
    console.error('Error rendering slide content:', error);
    container.innerHTML = `
      <div style="
        position: absolute; 
        left: 50%; 
        top: 50%; 
        transform: translate(-50%, -50%); 
        color: #666; 
        font-size: 18px; 
        text-align: center;
      ">
        <div>Slide Content Error</div>
        <div style="font-size: 14px; margin-top: 10px;">${slide.elements?.length || 0} elements</div>
      </div>
    `;
  }
  
  return container;
};

// Enhanced PDF Export Function
export const exportToPDF = async (
  deck: SlideDeck, 
  template: Template, 
  onProgress?: (progress: number) => void
): Promise<void> => {
  try {
    console.log('Starting PDF export...');
    onProgress?.(10);

    // Load required libraries
    await loadLibraries();
    onProgress?.(20);

    // Initialize jsPDF
    const jsPDF = window.jsPDF || (window as any).jspdf?.jsPDF;
    if (!jsPDF) {
      throw new Error('jsPDF library not loaded');
    }

    const pdf = new jsPDF('landscape', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    onProgress?.(30);

    // Process each slide
    for (let i = 0; i < deck.slides.length; i++) {
      const slide = deck.slides[i];
      console.log(`Processing slide ${i + 1}/${deck.slides.length}`);

      if (i > 0) {
        pdf.addPage();
      }

      try {
        // Create slide renderer
        const slideContainer = await createSlideRenderer(slide, template);
        
        // Make visible for capture
        slideContainer.style.visibility = 'visible';
        slideContainer.style.opacity = '1';
        
        // Wait a bit more for rendering
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Capture slide as canvas
        const canvas = await window.html2canvas(slideContainer, {
          width: SLIDE_DIMENSIONS.pixelWidth,
          height: SLIDE_DIMENSIONS.pixelHeight,
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          foreignObjectRendering: false,
          logging: false
        });
        
        // Add image to PDF
        const imgData = canvas.toDataURL('image/png', 0.95);
        pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pageHeight);
        
        // Cleanup
        document.body.removeChild(slideContainer);
        
      } catch (error) {
        console.error(`Error processing slide ${i + 1}:`, error);
        
        // Add error slide
        pdf.setFontSize(20);
        pdf.text(`Slide ${i + 1} - Error during rendering`, pageWidth / 2, pageHeight / 2, { align: 'center' });
      }

      // Update progress
      const slideProgress = 30 + ((i + 1) / deck.slides.length) * 60;
      onProgress?.(slideProgress);
    }

    onProgress?.(90);

    // Save PDF
    const fileName = `${deck.title || 'Presentation'}.pdf`;
    pdf.save(fileName);
    
    onProgress?.(100);
    console.log('PDF export completed successfully');
    
  } catch (error) {
    console.error('PDF export failed:', error);
    throw new Error(`Failed to export PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Enhanced HTML Export Function
export const exportToHTML = async (
  deck: SlideDeck, 
  template: Template, 
  onProgress?: (progress: number) => void
): Promise<void> => {
  try {
    console.log('Starting HTML export...');
    onProgress?.(10);

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${deck.title || 'Presentation'}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: Arial, sans-serif;
      background: #000;
      color: #fff;
      overflow: hidden;
    }
    
    .presentation-container {
      width: 100vw;
      height: 100vh;
      position: relative;
    }
    
    .slide {
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
      display: none;
      background: #fff;
      color: #000;
    }
    
    .slide.active {
      display: block;
    }
    
    .slide-content {
      width: 800px;
      height: 450px;
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) scale(min(calc(100vw / 800), calc(100vh / 450)));
      transform-origin: center;
    }
    
    .controls {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 1000;
      display: flex;
      gap: 10px;
    }
    
    .control-btn {
      background: rgba(0, 0, 0, 0.7);
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 5px;
      cursor: pointer;
      font-size: 14px;
    }
    
    .control-btn:hover {
      background: rgba(0, 0, 0, 0.9);
    }
    
    .control-btn:disabled {
      background: rgba(0, 0, 0, 0.3);
      cursor: not-allowed;
    }
    
    .slide-counter {
      background: rgba(0, 0, 0, 0.7);
      color: white;
      padding: 10px 20px;
      border-radius: 5px;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="presentation-container">
    ${deck.slides.map((slide, index) => {
      const backgroundStyle = getBackgroundStyle(slide, template);
      const bgStyleString = Object.entries(backgroundStyle)
        .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
        .join('; ');
      
      return `
        <div class="slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
          <div class="slide-content" style="${bgStyleString}">
            ${renderSlideForExport(slide)}
          </div>
        </div>
      `;
    }).join('')}
  </div>
  
  <div class="controls">
    <button class="control-btn" id="prevBtn" onclick="previousSlide()">← Previous</button>
    <div class="slide-counter">
      <span id="currentSlide">1</span> / <span id="totalSlides">${deck.slides.length}</span>
    </div>
    <button class="control-btn" id="nextBtn" onclick="nextSlide()">Next →</button>
  </div>

  <script>
    let currentSlideIndex = 0;
    const totalSlides = ${deck.slides.length};
    
    function showSlide(index) {
      document.querySelectorAll('.slide').forEach(slide => slide.classList.remove('active'));
      document.querySelector(\`[data-slide="\${index}"]\`).classList.add('active');
      document.getElementById('currentSlide').textContent = index + 1;
      
      document.getElementById('prevBtn').disabled = index === 0;
      document.getElementById('nextBtn').disabled = index === totalSlides - 1;
    }
    
    function nextSlide() {
      if (currentSlideIndex < totalSlides - 1) {
        currentSlideIndex++;
        showSlide(currentSlideIndex);
      }
    }
    
    function previousSlide() {
      if (currentSlideIndex > 0) {
        currentSlideIndex--;
        showSlide(currentSlideIndex);
      }
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        previousSlide();
      }
    });
    
    // Initialize
    showSlide(0);
  </script>
</body>
</html>
    `;

    onProgress?.(90);

    // Create and download HTML file
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deck.title || 'Presentation'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    onProgress?.(100);
    console.log('HTML export completed successfully');
    
  } catch (error) {
    console.error('HTML export failed:', error);
    throw new Error(`Failed to export HTML: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Main export handler function
export const exportPresentation = async (
  format: ExportFormat | string,
  deck: SlideDeck,
  template: Template,
  onProgress?: (progress: number) => void
): Promise<void> => {
  // Ensure format is a string
  const formatStr = typeof format === 'string' ? format : String(format);
  
  console.log('Export requested for format:', formatStr);
  
  switch (formatStr) {
    case 'pdf':
      return exportToPDF(deck, template, onProgress);
    case 'powerpoint':
    case 'pptx':
      return exportToPowerPoint(deck, template, onProgress);
    case 'html':
      return exportToHTML(deck, template, onProgress);
    default:
      throw new Error(`Unsupported export format: ${formatStr}`);
  }
};