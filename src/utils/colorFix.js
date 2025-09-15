// Quick fix for oklch color issues in export
// This will be included before any export operations
(function() {
  // Create style override for export containers
  const style = document.createElement('style');
  style.textContent = `
    /* Override oklch colors for export containers */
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
    
    /* Convert common oklch patterns */
    [data-export-container] {
      color: #1f2937 !important;
      background-color: #ffffff !important;
    }
    
    [data-export-container] [style*="oklch"] {
      color: #1f2937 !important;
    }
  `;
  document.head.appendChild(style);
  
  // Mark export containers
  window.markAsExportContainer = function(element) {
    element.setAttribute('data-export-container', 'true');
  };
})();