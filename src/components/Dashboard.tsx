import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { 
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Share2,
  Download,
  Play,
  Sparkles,
  Clock,
  FileText
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import type { SlideDeck, User, Template } from '../types';

interface DashboardProps {
  user: User;
  decks: SlideDeck[];
  templates: Template[];
  customTemplates: Template[];
  onCreateNew: () => void;
  onEditDeck: (deck: SlideDeck) => void;
  onDeleteDeck: (deckId: string) => void;
  onSignOut: () => void;
  onCreateTemplate?: () => void;
  onEditTemplate?: (template: Template) => void;
  onDeleteTemplate?: (templateId: string) => void;
}

export function Dashboard({ 
  user, 
  decks, 
  templates, 
  customTemplates,
  onCreateNew, 
  onEditDeck, 
  onDeleteDeck,
  onSignOut,
  onCreateTemplate,
  onEditTemplate,
  onDeleteTemplate
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'presentations' | 'templates'>('presentations');

  const filteredDecks = decks.filter(deck =>
    deck.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTemplates = customTemplates.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getTemplate = (templateId: string) => {
    return templates.find(t => t.id === templateId) || templates[0];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold">SlideAI</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button onClick={onCreateNew} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                New Presentation
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuItem onClick={onSignOut}>
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">
            Create beautiful presentations with AI in seconds
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={onCreateNew}>
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Plus className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle>Create New</CardTitle>
              <CardDescription>Start with AI or choose a template</CardDescription>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle>Import File</CardTitle>
              <CardDescription>Upload PDF, PPTX, or text file</CardDescription>
            </CardHeader>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow" 
            onClick={onCreateTemplate}
          >
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-6 h-6 text-purple-600" />
              </div>
              <CardTitle>Create Template</CardTitle>
              <CardDescription>Design your own custom template</CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-1 mb-6 border-b border-gray-200">
          <Button
            variant={activeTab === 'presentations' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('presentations')}
            className="rounded-none border-b-2 border-transparent"
          >
            <FileText className="w-4 h-4 mr-2" />
            Presentations
            <Badge variant="secondary" className="ml-2">{decks.length}</Badge>
          </Button>
          <Button
            variant={activeTab === 'templates' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('templates')}
            className="rounded-none border-b-2 border-transparent"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Templates
            <Badge variant="secondary" className="ml-2">{customTemplates.length}</Badge>
          </Button>
        </div>

        {/* Search and Filter */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold">
              {activeTab === 'presentations' ? 'Your Presentations' : 'Custom Templates'}
            </h2>
            <Badge variant="secondary">
              {activeTab === 'presentations' ? `${decks.length} total` : `${customTemplates.length} custom`}
            </Badge>
          </div>
          
          <div className="flex items-center space-x-2">
            {activeTab === 'templates' && (
              <Button onClick={onCreateTemplate} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                New Template
              </Button>
            )}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
          </div>
        </div>

        {/* Content Grid */}
        {activeTab === 'presentations' ? (
          /* Presentations Grid */
          filteredDecks.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium mb-2">
                {decks.length === 0 ? 'No presentations yet' : 'No matching presentations'}
              </h3>
              <p className="text-muted-foreground mb-4">
                {decks.length === 0 
                  ? 'Create your first presentation to get started' 
                  : 'Try adjusting your search terms'
                }
              </p>
              {decks.length === 0 && (
                <Button onClick={onCreateNew}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Presentation
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDecks.map((deck) => {
                const template = getTemplate(deck.templateId);
                return (
                  <Card key={deck.id} className="hover:shadow-lg transition-shadow group cursor-pointer">
                    <div className="relative" onClick={() => onEditDeck(deck)}>
                      <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-lg overflow-hidden">
                        {deck.thumbnail ? (
                          <h1>hello</h1>
                        ) : (
                          <div 
                            className="w-full h-full flex items-center justify-center"
                            style={{ backgroundColor: template.colors.background }}
                          >
                            <FileText className="w-8 h-8 text-white/80" />
                          </div>
                        )}
                      </div>
                      
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="secondary" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => {
                              e.stopPropagation();
                              onEditDeck(deck);
                            }}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Play className="w-4 h-4 mr-2" />
                              Present
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Share2 className="w-4 h-4 mr-2" />
                              Share
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="w-4 h-4 mr-2" />
                              Export
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteDeck(deck.id);
                              }}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                    
                    <CardHeader className="pb-2">
                      <CardTitle className="line-clamp-1">{deck.title}</CardTitle>
                      <CardDescription className="flex items-center text-xs">
                        <Clock className="w-3 h-3 mr-1" />
                        Modified {formatDate(deck.updatedAt)}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-xs">
                          {template.name}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {deck.slides.length} slides
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )
        ) : (
          /* Templates Grid */
          filteredTemplates.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium mb-2">
                {customTemplates.length === 0 ? 'No custom templates yet' : 'No matching templates'}
              </h3>
              <p className="text-muted-foreground mb-4">
                {customTemplates.length === 0 
                  ? 'Create your first custom template to get started' 
                  : 'Try adjusting your search terms'
                }
              </p>
              {customTemplates.length === 0 && (
                <Button onClick={onCreateTemplate}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Template
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredTemplates.map((template) => (
                <Card key={template.id} className="hover:shadow-lg transition-shadow group cursor-pointer">
                  <div className="relative">
                    <div className="aspect-video rounded-t-lg overflow-hidden" style={{ background: template.colors.background }}>
                      {template.previewImage ? (
                        <h1>hello</h1>
                      ) : (
                        <div className="w-full h-full p-6 flex flex-col justify-center">
                          <div 
                            className="text-2xl font-bold mb-2"
                            style={{ color: template.colors.text, fontFamily: template.typography.heading }}
                          >
                            Sample Title
                          </div>
                          <div 
                            className="text-sm opacity-80"
                            style={{ color: template.colors.text, fontFamily: template.typography.body }}
                          >
                            Preview content
                          </div>
                          <div 
                            className="w-12 h-1 mt-3 rounded"
                            style={{ backgroundColor: template.colors.accent }}
                          />
                        </div>
                      )}
                    </div>
                    
                    
                  </div>
                </Card>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}