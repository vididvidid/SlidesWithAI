/**
 * src/App.tsx
 * * This is the root component of the application. It acts as a controller that determines
 * which view or component to display based on the application's overall state.
 */

// Import the central state management hook
import { useAppState } from './hooks/useAppState';

// Import all the major view components
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { TemplateSelector } from './components/TemplateSelector';
import { AdvancedSlideEditor } from './components/AdvancedSlideEditor';
import { PresentationMode } from './components/PresentationMode';
import { JSONViewer } from './components/JSONViewer';
import { TemplateBuilder } from './components/TemplateBuilder';
import { TemplateDesignEditor } from './components/TemplateDesignEditor';
import { GenerationWizard } from './components/GenerationWizard';
import { Toaster } from './components/ui/sonner'; // For displaying notifications

/**
 * The main App component.
 */
export default function App() {
  // Destructure state, actions, and data from our custom state management hook.
  // This single hook provides everything needed to run the application.
  const { 
    state,              // The current state of the app (e.g., current view, user, open deck)
    actions,            // All functions that can change the state (e.g., login, addSlide)
    templates,          // The list of predefined presentation templates
    customTemplates,    // User-created templates loaded from local storage
    customLayouts       // User-created slide layouts loaded from local storage
  } = useAppState();

  /**
   * The Generation Wizard is a special case. It's an overlay that should appear on top
   * of any other view whenever the `generationState` is active. This logic checks for
   * that state and renders the wizard exclusively, preventing interaction with other UI elements.
   */
  if (state.generationState) {
    return (
      <GenerationWizard
        // Pass the wizard's specific state slice
        generationState={state.generationState}
        // Connect the wizard's actions to the main state management functions
        onUpdateOutline={actions.updateGenerationOutline}
        onConfirmLayouts={actions.generateFinalDeck}
        onCancel={actions.cancelGeneration}
        // Provide the user's custom layouts and the functions to manage them
        customLayouts={customLayouts}
        onSaveCustomLayout={actions.saveCustomLayout}
        onDeleteCustomLayout={actions.deleteCustomLayout}
      />
    );
  }

  /**
   * This function determines which main component to display based on the `currentView`
   * string stored in the application state.
   */
  const renderCurrentView = () => {
    switch (state.currentView) {
      // Show the landing page for logged-out users.
      case 'landing':
        return <LandingPage onGetStarted={actions.login} />;
      
      // The main dashboard for logged-in users to see their presentations.
      case 'dashboard':
        return (
          <Dashboard
            user={state.user!}
            decks={state.decks}
            templates={templates}
            customTemplates={customTemplates}
            onCreateNew={() => actions.setView('create')}
            onEditDeck={actions.editDeck}
            onDeleteDeck={actions.deleteDeck}
            onSignOut={actions.logout}
            onCreateTemplate={() => actions.setView('template-builder')}
            onEditTemplate={actions.editTemplate}
            onDeleteTemplate={actions.deleteTemplate}
          />
        );
      
      // The view for selecting a template or starting the AI generation process.
      case 'create':
        return (
          <TemplateSelector
            templates={templates}
            onBack={() => actions.setView('dashboard')}
            onStartWizard={actions.startGenerationWizard}
          />
        );
      
      // The main editor view for working on a specific presentation deck.
      case 'edit':
        return state.currentDeck && state.selectedTemplate ? (
          <AdvancedSlideEditor
            deck={state.currentDeck}
            template={state.selectedTemplate}
            templates={templates}
            currentSlideIndex={state.currentSlideIndex}
            editorState={state.editorState}
            onBack={() => actions.setView('dashboard')}
            onUpdateSlideElement={actions.updateSlideElement}
            onAddSlideElement={actions.addSlideElement}
            onDeleteSlideElement={actions.deleteSlideElement}
            onChangeTemplate={actions.changeTemplate}
            onPresent={actions.presentDeck}
            onSetCurrentSlide={actions.setCurrentSlide}
            onUpdateEditorState={actions.updateEditorState}
            onExportJSON={() => actions.setView('json-view')}
            onAddSlide={actions.addSlide}
            onCopyElements={actions.copyElements}
            onPasteElements={actions.pasteElements}
            onAddImageElement={actions.addImageElement}
            onUndo={actions.undo}
            onRedo={actions.redo}
            canUndo={state.historyIndex > 0}
            canRedo={state.historyIndex < state.history.length - 1}
            onBringToFront={actions.bringToFront}
            onSendToBack={actions.sendToBack}
          />
        ) : null;
      
      // Full-screen presentation mode.
      case 'present':
        return state.currentDeck && state.selectedTemplate ? (
          <PresentationMode
            deck={state.currentDeck}
            template={state.selectedTemplate}
            onExit={() => actions.setView('edit')}
          />
        ) : null;
      
      // A developer tool to view the presentation's raw JSON data.
      case 'json-view':
        return state.currentDeck ? (
          <JSONViewer
            deck={state.currentDeck}
            onBack={() => actions.setView('edit')}
            onUpdateDeck={() => {
              actions.setView('edit');
            }}
          />
        ) : null;
      
      // The first step in creating a new custom template.
      case 'template-builder':
        return (
          <TemplateBuilder
            onBack={() => actions.setView('dashboard')}
            onSaveTemplate={(template) => {
              actions.saveTemplate(template);
              actions.setView('dashboard');
            }}
            onNextStep={actions.startTemplateDesign}
          />
        );
        
      // The editor for designing the slides within a custom template.
      case 'template-design':
        return state.templateInProgress && state.currentDeck && state.selectedTemplate ? (
          <TemplateDesignEditor
            templateInProgress={state.templateInProgress}
            deck={state.currentDeck}
            template={state.selectedTemplate}
            templates={templates}
            currentSlideIndex={state.currentSlideIndex}
            editorState={state.editorState}
            onBack={() => actions.setView('template-builder')}
            onSaveTemplate={actions.saveTemplateWithSlides}
            onUpdateSlideElement={actions.updateSlideElement}
            onAddSlideElement={actions.addSlideElement}
            onDeleteSlideElement={actions.deleteSlideElement}
            onSetCurrentSlide={actions.setCurrentSlide}
            onUpdateEditorState={actions.updateEditorState}
            onAddSlide={actions.addSlide}
            onCopyElements={actions.copyElements}
            onPasteElements={actions.pasteElements}
            onAddImageElement={actions.addImageElement}
            onUndo={actions.undo}
            onRedo={actions.redo}
            canUndo={state.historyIndex > 0}
            canRedo={state.historyIndex < state.history.length - 1}
            onBringToFront={actions.bringToFront}
            onSendToBack={actions.sendToBack}
          />
        ) : null;
        
      // Default fallback view.
      default:
        return <LandingPage onGetStarted={actions.login} />;
    }
  };

  /**
   * The final render output for the entire application.
   * It renders the currently active view and the Toaster component,
   * which handles all pop-up notifications (toasts).
   */
  return (
    <>
      {renderCurrentView()}
      <Toaster />
    </>
  );
}