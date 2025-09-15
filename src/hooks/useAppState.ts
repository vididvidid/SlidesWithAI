import { useState, useCallback, useMemo } from 'react';
import type { AppState, AppView, SlideDeck, Template, Slide, SlideElement, EditorState, HistoryState,  GenerationOutline, LayoutType, ChartConfig, CustomLayout } from '../types';
import { mockUser, mockDecks, templates } from '../data/mockData';
import { toast } from 'sonner';

const initialEditorState: EditorState = {
  selectedElements: [],
  clipboard: [],
  zoom: 1,
  gridEnabled: false,
  snapToGrid: true,
  tool: 'select'
};

const initialState: AppState = {
  currentView: 'landing',
  user: null,
  currentDeck: null,
  selectedTemplate: null,
  decks: [],
  isGenerating: false,
  editorState: initialEditorState,
  currentSlideIndex: 0,
  history: [],
  historyIndex: -1,
  templateInProgress: undefined,
  generationState: undefined,
};

const blankTemplate: Template = {
  id: 'blank_default',
  name: 'Blank',
  description: 'A clean, simple starting point.',
  previewImage: '',
  category: 'minimal',
  colors: { primary: '#000000', secondary: '#666666', accent: '#3b82f6', background: '#ffffff', text: '#000000' },
  typography: { heading: 'Inter, sans-serif', body: 'Inter, sans-serif' },
};

export function useAppState() {
  const [state, setState] = useState<AppState>(initialState);
  const [customTemplates, setCustomTemplates] = useState<Template[]>(() => {
    try {
      const saved = localStorage.getItem('presentation_custom_templates');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Failed to load custom templates:', error);
      return [];
    }
  });

  const [customLayouts, setCustomLayouts] = useState<CustomLayout[]>(() => {
    try {
      const saved = localStorage.getItem('presentation_custom_layouts');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Failed to load custom layouts:', error);
      return [];
    }
  });

  const allTemplates = [...templates, ...customTemplates];

  const saveToHistory = useCallback((currentState: AppState) => {
    if (!currentState.currentDeck) return currentState;
    const historyEntry: HistoryState = {
      deck: JSON.parse(JSON.stringify(currentState.currentDeck)),
      slideIndex: currentState.currentSlideIndex,
      editorState: JSON.parse(JSON.stringify(currentState.editorState)),
      timestamp: Date.now()
    };
    const newHistory = currentState.history.slice(0, currentState.historyIndex + 1);
    newHistory.push(historyEntry);
    if (newHistory.length > 50) newHistory.shift();
    return { ...currentState, history: newHistory, historyIndex: newHistory.length - 1 };
  }, []);

  // const createSlideFromTemplate = useCallback((templateSlide: Slide, content: { heading: string; content?: string }, slideId: string) => {
  //   return {
  //     ...templateSlide,
  //     id: slideId,
  //     elements: templateSlide.elements?.map((element, elementIndex) => {
  //       const newElement = { ...element, id: `element_${slideId}_${elementIndex + 1}` };
  //       if (element.type === 'text' && element.description) {
  //         if (element.description.toLowerCase().includes('title') || element.description.toLowerCase().includes('heading')) {
  //           newElement.content = content.heading;
  //         } else if (element.description.toLowerCase().includes('content') || element.description.toLowerCase().includes('body')) {
  //           newElement.content = content.content || 'Add your content here...';
  //         }
  //       } else if (element.type === 'text' && !element.description) {
  //         if ((element.style.fontSize && element.style.fontSize >= 30) || element.position.y <= 150) {
  //           newElement.content = content.heading;
  //         } else {
  //           newElement.content = content.content || 'Add your content here...';
  //         }
  //       }
  //       return newElement;
  //     }) || []
  //   };
  // }, []);

  // --- GENERATION WIZARD LOGIC ---

  const startGenerationWizard = useCallback(async (prompt: string, template: Template | null) => {
    setState(prev => ({
      ...prev,
      selectedTemplate: template || blankTemplate,
      generationState: {
        step: 'prompt',
        prompt: prompt,
        outline: null,
        selectedLayouts: {},
      }
    }));

    try {
      const response = await fetch('/api/generate-outline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to generate outline.');
      }
      const outline = await response.json();
      setState(prev => ({
        ...prev,
        generationState: prev.generationState ? { ...prev.generationState, step: 'outline', outline: outline } : undefined
      }));
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      setState(prev => ({
        ...prev,
        generationState: prev.generationState ? { ...prev.generationState, step: 'error', errorMessage } : undefined
      }));
    }
  }, []);

  const updateGenerationOutline = useCallback((outline: GenerationOutline) => {
    setState(prev => ({
      ...prev,
      generationState: prev.generationState ? { ...prev.generationState, step: 'layout', outline: outline } : undefined
    }));
  }, []);

  const generateFinalDeck = useCallback(async (layouts: { [slideIndex: number]: LayoutType }) => {
    const currentGenerationState = state.generationState;
    const currentTemplate = state.selectedTemplate;

    if (!currentGenerationState?.outline || !currentTemplate) {
      toast.error("Generation process is missing critical data. Please start over.");
      setState(prev => ({ ...prev, generationState: undefined, isGenerating: false }));
      return;
    }

    setState(prev => ({
      ...prev,
      isGenerating: true,
      generationState: { ...currentGenerationState, step: 'generating' },
    }));

    try {
      const { outline } = currentGenerationState;
      const slideContentPromises = outline.headings.map((heading, index) =>
        fetch('/api/generate-slide-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deckTitle: outline.title, slideHeading: heading, layout: layouts[index] }),
        }).then(res => {
          if (!res.ok) throw new Error(`Failed to generate content for slide ${index + 1}`);
          return res.json();
        })
      );
      const slideContents = await Promise.all(slideContentPromises);

      const newDeck: SlideDeck = {
        id: `deck_${Date.now()}`,
        title: outline.title,
        templateId: currentTemplate.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        slides: outline.headings.map((heading, index) => {
          const slideId = `slide_${index + 1}`;
          const slideData = slideContents[index];
          const content = slideData?.content || 'Content generation failed.';
          const chartConfig: ChartConfig | undefined = slideData?.chartConfig;

          const elements: SlideElement[] = [
            { id: `el_${slideId}_1`, type: 'text', position: { x: 50, y: 60 }, size: { width: 700, height: 80 }, zIndex: 1, content: heading, style: { fontSize: 40, fontWeight: 'bold', color: currentTemplate.colors.text, fontFamily: currentTemplate.typography.heading } },
            { id: `el_${slideId}_2`, type: 'text', position: { x: 50, y: 150 }, size: { width: chartConfig ? 350 : 700, height: 300 }, zIndex: 2, content: content, style: { fontSize: 20, color: currentTemplate.colors.text, fontFamily: currentTemplate.typography.body, textAlign: 'left' } }
          ];

          if (chartConfig) {
            elements.push({
              id: `el_${slideId}_chart`,
              type: 'chart',
              position: { x: 420, y: 150 },
              size: { width: 350, height: 250 },
              zIndex: 3,
              style: {},
              chartConfig: chartConfig,
            });
          }

          return {
            id: slideId,
            layout: 'custom',
            elements: elements,
          };
        })
      };

      setState(prev => {
        const newState = {
          ...prev,
          isGenerating: false,
          currentDeck: newDeck,
          decks: [...prev.decks, newDeck],
          currentView: 'edit' as AppView,
          currentSlideIndex: 0,
          generationState: undefined,
          history: [],
          historyIndex: -1,
        };
        return saveToHistory(newState);
      });
      toast.success("Presentation generated successfully!");

    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during final generation.";
      toast.error(errorMessage);
      setState(prev => ({
        ...prev,
        isGenerating: false,
        generationState: prev.generationState ? { ...prev.generationState, step: 'error', errorMessage } : undefined
      }));
    }
  }, [saveToHistory, state.generationState, state.selectedTemplate]);

  const cancelGeneration = useCallback(() => {
    setState(prev => ({ ...prev, generationState: undefined, selectedTemplate: null }));
  }, []);

  // --- GENERAL ACTIONS ---

  const setView = useCallback((view: AppView) => setState(prev => ({ ...prev, currentView: view })), []);
  const login = useCallback(() => setState(prev => ({ ...prev, user: mockUser, decks: mockDecks, currentView: 'dashboard' })), []);
  const logout = useCallback(() => setState(prev => ({ ...prev, user: null, currentDeck: null, selectedTemplate: null, decks: [], currentView: 'landing' })), []);

  // --- DECK & SLIDE ACTIONS ---

  const editDeck = useCallback((deck: SlideDeck) => {
    const template = allTemplates.find(t => t.id === deck.templateId) || blankTemplate;
    setState(prev => {
      const newState = {
        ...prev,
        currentDeck: deck,
        selectedTemplate: template,
        currentView: 'edit' as AppView,
        currentSlideIndex: 0,
        history: [],
        historyIndex: -1,
      };
      return saveToHistory(newState);
    });
  }, [saveToHistory, allTemplates]);
  
  const deleteDeck = useCallback((deckId: string) => {
    setState(prev => ({ ...prev, decks: prev.decks.filter(d => d.id !== deckId) }));
    toast.success("Deck deleted.");
  }, []);
  
  const addSlide = useCallback((afterIndex?: number) => {
    setState(prev => {
      if (!prev.currentDeck || !prev.selectedTemplate) return prev;
      const newSlide: Slide = {
        id: `slide_${Date.now()}`,
        layout: 'custom',
        elements: [],
      };
      const newSlides = [...prev.currentDeck.slides];
      const insertIndex = afterIndex !== undefined ? afterIndex + 1 : newSlides.length;
      newSlides.splice(insertIndex, 0, newSlide);
      const newDeck = { ...prev.currentDeck, slides: newSlides };
      const newState = { ...prev, currentDeck: newDeck, currentSlideIndex: insertIndex };
      return saveToHistory(newState);
    });
  }, [saveToHistory]);

  const setCurrentSlide = useCallback((index: number) => {
    setState(prev => ({ ...prev, currentSlideIndex: index }));
  }, []);
  
  const changeTemplate = useCallback((templateId: string) => {
    const newTemplate = allTemplates.find(t => t.id === templateId);
    if (newTemplate) {
      setState(prev => {
        if (!prev.currentDeck) return prev;
        const newDeck = { ...prev.currentDeck, templateId };
        const newState = { ...prev, currentDeck: newDeck, selectedTemplate: newTemplate };
        return saveToHistory(newState);
      });
      toast.success(`Template changed to ${newTemplate.name}`);
    }
  }, [allTemplates, saveToHistory]);
  
  // --- ELEMENT ACTIONS ---

  const updateSlideElement = useCallback((slideId: string, elementId: string, updates: Partial<SlideElement>) => {
    setState(prev => {
      if (!prev.currentDeck) return prev;
      const newDeck = {
        ...prev.currentDeck,
        slides: prev.currentDeck.slides.map(slide => {
          if (slide.id !== slideId) return slide;
          return {
            ...slide,
            elements: slide.elements.map(el => el.id === elementId ? { ...el, ...updates } : el)
          };
        })
      };
      const newState = { ...prev, currentDeck: newDeck };
      return saveToHistory(newState);
    });
  }, [saveToHistory]);

  const addSlideElement = useCallback((slideId: string, element: Omit<SlideElement, 'id'>): string => {
    const newElementId = `el_${slideId}_${Date.now()}`;
    setState(prev => {
      if (!prev.currentDeck) return prev;
      const newDeck = {
        ...prev.currentDeck,
        slides: prev.currentDeck.slides.map(slide => {
          if (slide.id !== slideId) return slide;
          const newElement: SlideElement = { ...element, id: newElementId };
          return { ...slide, elements: [...slide.elements, newElement] };
        })
      };
      const newState = { ...prev, currentDeck: newDeck };
      return saveToHistory(newState);
    });
    return newElementId;
  }, [saveToHistory]);

  const deleteSlideElement = useCallback((slideId: string, elementId: string) => {
    setState(prev => {
      if (!prev.currentDeck) return prev;
      const newDeck = {
        ...prev.currentDeck,
        slides: prev.currentDeck.slides.map(slide => {
          if (slide.id !== slideId) return slide;
          return { ...slide, elements: slide.elements.filter(el => el.id !== elementId) };
        })
      };
      const newState = { ...prev, currentDeck: newDeck };
      return saveToHistory(newState);
    });
  }, [saveToHistory]);
  
  const copyElements = useCallback(() => {
    setState(prev => {
      if (!prev.currentDeck) return prev;
      const currentSlide = prev.currentDeck.slides[prev.currentSlideIndex];
      const selected = currentSlide.elements.filter(el => prev.editorState.selectedElements.includes(el.id));
      return { ...prev, editorState: { ...prev.editorState, clipboard: selected } };
    });
  }, []);

  const pasteElements = useCallback(() => {
    setState(prev => {
      if (!prev.currentDeck || prev.editorState.clipboard.length === 0) return prev;
      const currentSlide = prev.currentDeck.slides[prev.currentSlideIndex];
      const newElements = prev.editorState.clipboard.map(el => ({
        ...el,
        id: `el_${currentSlide.id}_${Date.now()}_${Math.random()}`,
        position: { x: el.position.x + 20, y: el.position.y + 20 },
        zIndex: Date.now()
      }));
      const newSlide = { ...currentSlide, elements: [...currentSlide.elements, ...newElements] };
      const newDeck = {
        ...prev.currentDeck,
        slides: prev.currentDeck.slides.map((s, i) => i === prev.currentSlideIndex ? newSlide : s)
      };
      const newState = { ...prev, currentDeck: newDeck };
      return saveToHistory(newState);
    });
  }, [saveToHistory]);
  
  const bringToFront = useCallback(() => {
    // Implementation for bringToFront
  }, []);

  const sendToBack = useCallback(() => {
    // Implementation for sendToBack
  }, []);
  
  // --- EDITOR STATE & HISTORY ---
  
  const updateEditorState = useCallback((updates: Partial<EditorState>) => {
    setState(prev => ({ ...prev, editorState: { ...prev.editorState, ...updates } }));
  }, []);

  const undo = useCallback(() => {
    if (state.historyIndex > 0) {
      const prevState = state.history[state.historyIndex - 1];
      setState(prev => ({
        ...prev,
        currentDeck: prevState.deck,
        currentSlideIndex: prevState.slideIndex,
        editorState: prevState.editorState,
        historyIndex: prev.historyIndex - 1,
      }));
    }
  }, [state.history, state.historyIndex]);

  const redo = useCallback(() => {
    if (state.historyIndex < state.history.length - 1) {
      const nextState = state.history[state.historyIndex + 1];
      setState(prev => ({
        ...prev,
        currentDeck: nextState.deck,
        currentSlideIndex: nextState.slideIndex,
        editorState: nextState.editorState,
        historyIndex: prev.historyIndex + 1,
      }));
    }
  }, [state.history, state.historyIndex]);

  // --- AI Content Actions ---

  const regenerateDeck = useCallback(async () => {
    if (!state.currentDeck) return;
    toast.info("AI is regenerating the entire presentation...");
    setState(prev => ({ ...prev, isGenerating: true }));
    try {
      const response = await fetch('/api/regenerate-deck', {
        method: 'POST',
        body: JSON.stringify({ deck: state.currentDeck }),
      });
      if (!response.ok) throw new Error('Failed to regenerate presentation.');
      const newDeck = await response.json();
      setState(prev => {
        const newState = { ...prev, currentDeck: newDeck, isGenerating: false };
        return saveToHistory(newState);
      });
      toast.success("Presentation regenerated!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An unknown error occurred.');
      setState(prev => ({ ...prev, isGenerating: false }));
    }
  }, [state.currentDeck, saveToHistory]);

  const rewriteSlide = useCallback(async (slideId: string) => {
    const slideToRewrite = state.currentDeck?.slides.find(s => s.id === slideId);
    if (!slideToRewrite) return;
    toast.info("AI is rewriting the slide content...");
    setState(prev => ({ ...prev, isGenerating: true }));
    try {
      const response = await fetch('/api/rewrite-slide-content', {
        method: 'POST',
        body: JSON.stringify({ slide: slideToRewrite }),
      });
      if (!response.ok) throw new Error('Failed to rewrite slide content.');
      const newSlideData = await response.json();
      setState(prev => {
        if (!prev.currentDeck) return prev;
        const newDeck = {
          ...prev.currentDeck,
          slides: prev.currentDeck.slides.map(s =>
            s.id === slideId ? { ...s, ...newSlideData } : s
          ),
        };
        const newState = { ...prev, currentDeck: newDeck, isGenerating: false };
        return saveToHistory(newState);
      });
      toast.success("Slide rewritten successfully!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An unknown error occurred.');
      setState(prev => ({ ...prev, isGenerating: false }));
    }
  }, [state.currentDeck, saveToHistory]);

  const changeSlideLayout = useCallback(async (slideId: string) => {
    toast.info("Changing slide layout is not yet implemented.");
    console.log("Change layout for slide:", slideId);
  }, []);

  const rewriteTextSnippet = useCallback(async (slideId: string, elementId: string, text: string) => {
    toast.info("Rewriting selected text...");
    try {
        const response = await fetch('/api/rewrite-text-snippet', {
          method: 'POST',
          body: JSON.stringify({ text }),
        });
        if (!response.ok) throw new Error('Failed to rewrite text.');
        const { rewrittenText } = await response.json();

        const element = state.currentDeck?.slides.find(s => s.id === slideId)?.elements.find(e => e.id === elementId);
        if(element && element.content) {
            const newContent = element.content.replace(text, rewrittenText);
            updateSlideElement(slideId, elementId, { content: newContent });
            toast.success("Text updated!");
        }
    } catch (error) {
        toast.error(error instanceof Error ? error.message : 'An unknown error occurred.');
    }
  }, [state.currentDeck, updateSlideElement]);


  // --- TEMPLATE & LAYOUT ACTIONS ---

  const saveCustomLayout = useCallback((name: string, elements: SlideElement[]) => {
    const newLayout: CustomLayout = {
      id: `layout_${Date.now()}`,
      name,
      elements,
    };
    setCustomLayouts(prev => {
      const updatedLayouts = [...prev, newLayout];
      localStorage.setItem('presentation_custom_layouts', JSON.stringify(updatedLayouts));
      return updatedLayouts;
    });
    toast.success(`Layout "${name}" saved!`);
  }, []);

  const deleteCustomLayout = useCallback((layoutId: string) => {
    setCustomLayouts(prev => {
      const updatedLayouts = prev.filter(l => l.id !== layoutId);
      localStorage.setItem('presentation_custom_layouts', JSON.stringify(updatedLayouts));
      return updatedLayouts;
    });
    toast.info("Custom layout deleted.");
  }, []);

  const saveTemplate = useCallback((template: Template) => {
    setCustomTemplates(prev => {
      const existingIndex = prev.findIndex(t => t.id === template.id);
      let updatedTemplates;
      if (existingIndex > -1) {
        updatedTemplates = [...prev];
        updatedTemplates[existingIndex] = template;
      } else {
        updatedTemplates = [...prev, template];
      }
      localStorage.setItem('presentation_custom_templates', JSON.stringify(updatedTemplates));
      return updatedTemplates;
    });
    toast.success(`Template "${template.name}" saved!`);
  }, []);

  const deleteTemplate = useCallback((templateId: string) => {
    setCustomTemplates(prev => {
      const updatedTemplates = prev.filter(t => t.id !== templateId);
      localStorage.setItem('presentation_custom_templates', JSON.stringify(updatedTemplates));
      return updatedTemplates;
    });
    toast.info("Template deleted.");
  }, []);

  const startTemplateDesign = useCallback((templateData: Partial<Template>) => {
    setState(prev => ({
      ...prev,
      templateInProgress: templateData,
      currentView: 'template-design',
    }));
  }, []);

  const editTemplate = useCallback((template: Template) => {
    setState(prev => ({
      ...prev,
      templateInProgress: template,
      currentView: 'template-design',
    }));
  }, []);

  const saveTemplateWithSlides = useCallback((finalTemplate?: Template) => {
    const templateToSave = finalTemplate || state.templateInProgress;
    if (!templateToSave || !templateToSave.name || !templateToSave.id) {
      toast.error("Cannot save template. Missing required information.");
      return;
    }
    saveTemplate(templateToSave as Template);
    setState(prev => ({
      ...prev,
      templateInProgress: undefined,
      currentView: 'dashboard',
    }));
  }, [state.templateInProgress, saveTemplate]);

  const addImageElement = useCallback((file: File) => {
    if (!state.currentDeck) {
      toast.error("Please open a presentation first.");
      return;
    };
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string;
      const currentSlideId = state.currentDeck!.slides[state.currentSlideIndex].id;
      
      const imageElement: Omit<SlideElement, 'id'> = {
        type: 'image',
        position: { x: 100, y: 100 },
        size: { width: 300, height: 200 },
        zIndex: Date.now(),
        src: imageUrl,
        style: {},
      };
      
      addSlideElement(currentSlideId, imageElement);
      toast.success("Image added successfully!");
    };
    reader.onerror = () => {
      toast.error("Failed to read image file.");
    };
    reader.readAsDataURL(file);
  }, [state.currentDeck, state.currentSlideIndex, addSlideElement]);
  
  const presentDeck = useCallback(() => {
    setState(prev => ({ ...prev, currentView: 'present' }));
  }, []);


  const actions = useMemo(() => ({
    startGenerationWizard,
    updateGenerationOutline,
    generateFinalDeck,
    cancelGeneration,
    setView,
    login,
    logout,
    editDeck,
    deleteDeck,
    addSlide,
    setCurrentSlide,
    changeTemplate,
    presentDeck,
    updateSlideElement,
    addSlideElement,
    deleteSlideElement,
    copyElements,
    pasteElements,
    addImageElement,
    bringToFront,
    sendToBack,
    updateEditorState,
    undo,
    redo,
    regenerateDeck,
    rewriteSlide,
    changeSlideLayout,
    rewriteTextSnippet,
    saveTemplate,
    deleteTemplate,
    startTemplateDesign,
    editTemplate,
    saveTemplateWithSlides,
    saveCustomLayout,
    deleteCustomLayout,
  }), [
    startGenerationWizard, updateGenerationOutline, generateFinalDeck, cancelGeneration,
    setView, login, logout, editDeck, deleteDeck, addSlide, setCurrentSlide, changeTemplate,
    presentDeck, updateSlideElement, addSlideElement, deleteSlideElement, copyElements,
    pasteElements, addImageElement, bringToFront, sendToBack, updateEditorState, undo, redo,
    regenerateDeck, rewriteSlide, changeSlideLayout, rewriteTextSnippet,
    saveTemplate, deleteTemplate, startTemplateDesign, editTemplate, saveTemplateWithSlides,
    saveCustomLayout, deleteCustomLayout,
  ]);

  return {
    state,
    templates: allTemplates,
    customTemplates,
    customLayouts,
    actions
  };
}