import type { Template, SlideDeck, User } from '../types';

export const mockUser: User = {
  id: 'user_1',
  name: 'Sarah Johnson',
  email: 'sarah@company.com',
  avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150&h=150&fit=crop&crop=face'
};

export const templates: Template[] = [
  {
    id: 'modern_dark',
    name: 'Modern Dark',
    description: 'Clean and professional with dark aesthetics',
    previewImage: 'https://images.unsplash.com/photo-1750056393349-dfaf647f7400?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBkYXJrJTIwcHJlc2VudGF0aW9uJTIwdGVtcGxhdGV8ZW58MXx8fHwxNzU2NTg5NjQ1fDA&ixlib=rb-4.1.0&q=80&w=1080',
    category: 'business',
    colors: {
      primary: '#ffffff',
      secondary: '#e2e8f0',
      accent: '#3b82f6',
      background: '#0f172a',
      text: '#ffffff'
    },
    typography: {
      heading: 'Inter, sans-serif',
      body: 'Inter, sans-serif'
    }
  },
  {
    id: 'minimal_light',
    name: 'Minimal Light',
    description: 'Simple and elegant with plenty of whitespace',
    previewImage: 'https://images.unsplash.com/photo-1752134593976-603769edccbb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwbGlnaHQlMjBjbGVhbiUyMHByZXNlbnRhdGlvbnxlbnwxfHx8fDE3NTY1ODk2NDh8MA&ixlib=rb-4.1.0&q=80&w=1080',
    category: 'minimal',
    colors: {
      primary: '#111827',
      secondary: '#6b7280',
      accent: '#10b981',
      background: '#ffffff',
      text: '#111827'
    },
    typography: {
      heading: 'Inter, sans-serif',
      body: 'Inter, sans-serif'
    }
  },
  {
    id: 'corporate_blue',
    name: 'Corporate Blue',
    description: 'Professional template perfect for business presentations',
    previewImage: 'https://images.unsplash.com/photo-1576085898274-069be5a26c58?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3Jwb3JhdGUlMjBidXNpbmVzcyUyMHByZXNlbnRhdGlvbnxlbnwxfHx8fDE3NTY1NjQ1MDJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    category: 'business',
    colors: {
      primary: '#1e40af',
      secondary: '#3b82f6',
      accent: '#fbbf24',
      background: '#f8fafc',
      text: '#1e293b'
    },
    typography: {
      heading: 'Inter, sans-serif',
      body: 'Inter, sans-serif'
    }
  },
  {
    id: 'creative_gradient',
    name: 'Creative Gradient',
    description: 'Vibrant and creative with beautiful gradients',
    previewImage: 'https://images.unsplash.com/photo-1733944698281-3a719a552c12?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMGNvbG9yZnVsJTIwZ3JhZGllbnQlMjBkZXNpZ258ZW58MXx8fHwxNzU2NTg5NjU1fDA&ixlib=rb-4.1.0&q=80&w=1080',
    category: 'creative',
    colors: {
      primary: '#7c3aed',
      secondary: '#a855f7',
      accent: '#ec4899',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      text: '#ffffff'
    },
    typography: {
      heading: 'Inter, sans-serif',
      body: 'Inter, sans-serif'
    }
  }
];

export const mockDecks: SlideDeck[] = [
  {
    id: 'deck_1',
    title: 'Q4 Marketing Strategy',
    templateId: 'corporate_blue',
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T14:22:00Z',
    thumbnail: 'https://images.unsplash.com/photo-1576085898274-069be5a26c58?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3Jwb3JhdGUlMjBidXNpbmVzcyUyMHByZXNlbnRhdGlvbnxlbnwxfHx8fDE3NTY1NjQ1MDJ8MA&ixlib=rb-4.1.0&q=80&w=300&h=200',
    slides: [
      {
        id: 's1',
        heading: 'Q4 Marketing Strategy',
        content: 'Driving growth through data-driven campaigns and customer-centric approaches',
        layout: 'title',
        elements: [
          {
            id: 'el1',
            type: 'text',
            position: { x: 50, y: 150 },
            size: { width: 800, height: 120 },
            zIndex: 1,
            content: 'Q4 Marketing Strategy',
            style: {
              fontSize: 48,
              fontWeight: 'bold',
              color: '#1e293b',
              fontFamily: 'Inter, sans-serif'
            }
          },
          {
            id: 'el2',
            type: 'text',
            position: { x: 50, y: 300 },
            size: { width: 800, height: 80 },
            zIndex: 2,
            content: 'Driving growth through data-driven campaigns and customer-centric approaches',
            style: {
              fontSize: 24,
              fontWeight: 'normal',
              color: '#1e293b',
              fontFamily: 'Inter, sans-serif',
              opacity: 0.9
            }
          }
        ]
      },
      {
        id: 's2',
        heading: 'Current Market Analysis',
        content: 'Our research shows significant opportunities in digital channels with 40% increased engagement rates and emerging trends in personalization.',
        layout: 'content',
        elements: [
          {
            id: 'el3',
            type: 'text',
            position: { x: 50, y: 100 },
            size: { width: 800, height: 80 },
            zIndex: 1,
            content: 'Current Market Analysis',
            style: {
              fontSize: 36,
              fontWeight: 'bold',
              color: '#1e293b',
              fontFamily: 'Inter, sans-serif'
            }
          },
          {
            id: 'el4',
            type: 'text',
            position: { x: 50, y: 200 },
            size: { width: 800, height: 200 },
            zIndex: 2,
            content: 'Our research shows significant opportunities in digital channels with 40% increased engagement rates and emerging trends in personalization.',
            style: {
              fontSize: 18,
              fontWeight: 'normal',
              color: '#1e293b',
              fontFamily: 'Inter, sans-serif',
              opacity: 0.9
            }
          }
        ]
      },
      {
        id: 's3',
        heading: 'Strategic Initiatives',
        content: '• Launch targeted social media campaigns\n• Implement AI-driven personalization\n• Expand influencer partnerships\n• Optimize email marketing flows',
        layout: 'content',
        elements: [
          {
            id: 'el5',
            type: 'text',
            position: { x: 50, y: 100 },
            size: { width: 800, height: 80 },
            zIndex: 1,
            content: 'Strategic Initiatives',
            style: {
              fontSize: 36,
              fontWeight: 'bold',
              color: '#1e293b',
              fontFamily: 'Inter, sans-serif'
            }
          },
          {
            id: 'el6',
            type: 'text',
            position: { x: 50, y: 200 },
            size: { width: 800, height: 200 },
            zIndex: 2,
            content: '• Launch targeted social media campaigns\n• Implement AI-driven personalization\n• Expand influencer partnerships\n• Optimize email marketing flows',
            style: {
              fontSize: 18,
              fontWeight: 'normal',
              color: '#1e293b',
              fontFamily: 'Inter, sans-serif',
              opacity: 0.9
            }
          }
        ]
      }
    ]
  },
  {
    id: 'deck_2',
    title: 'Product Launch Presentation',
    templateId: 'modern_dark',
    createdAt: '2024-01-10T09:15:00Z',
    updatedAt: '2024-01-12T16:45:00Z',
    thumbnail: 'https://images.unsplash.com/photo-1750056393349-dfaf647f7400?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=300&h=200',
    slides: [
      {
        id: 's1',
        heading: 'Introducing Next-Gen Platform',
        content: 'Revolutionary technology that transforms how teams collaborate',
        layout: 'title',
        elements: [
          {
            id: 'el7',
            type: 'text',
            position: { x: 50, y: 150 },
            size: { width: 800, height: 120 },
            zIndex: 1,
            content: 'Introducing Next-Gen Platform',
            style: {
              fontSize: 48,
              fontWeight: 'bold',
              color: '#ffffff',
              fontFamily: 'Inter, sans-serif'
            }
          },
          {
            id: 'el8',
            type: 'text',
            position: { x: 50, y: 300 },
            size: { width: 800, height: 80 },
            zIndex: 2,
            content: 'Revolutionary technology that transforms how teams collaborate',
            style: {
              fontSize: 24,
              fontWeight: 'normal',
              color: '#ffffff',
              fontFamily: 'Inter, sans-serif',
              opacity: 0.9
            }
          }
        ]
      },
      {
        id: 's2',
        heading: 'The Problem',
        content: 'Current solutions are fragmented, slow, and don\'t scale with modern team needs. Teams waste 40% of their time switching between tools.',
        imageUrl: 'https://images.unsplash.com/photo-1553028826-f4804a6dfd3f?w=400&h=300&fit=crop',
        layout: 'image-content',
        elements: [
          {
            id: 'el9',
            type: 'text',
            position: { x: 50, y: 100 },
            size: { width: 400, height: 80 },
            zIndex: 1,
            content: 'The Problem',
            style: {
              fontSize: 36,
              fontWeight: 'bold',
              color: '#ffffff',
              fontFamily: 'Inter, sans-serif'
            }
          },
          {
            id: 'el10',
            type: 'text',
            position: { x: 50, y: 200 },
            size: { width: 400, height: 200 },
            zIndex: 2,
            content: 'Current solutions are fragmented, slow, and don\'t scale with modern team needs. Teams waste 40% of their time switching between tools.',
            style: {
              fontSize: 18,
              fontWeight: 'normal',
              color: '#ffffff',
              fontFamily: 'Inter, sans-serif',
              opacity: 0.9
            }
          },
          {
            id: 'el11',
            type: 'image',
            position: { x: 500, y: 100 },
            size: { width: 400, height: 300 },
            zIndex: 3,
            src: 'https://images.unsplash.com/photo-1553028826-f4804a6dfd3f?w=400&h=300&fit=crop',
            alt: 'Problem illustration',
            style: {}
          }
        ]
      }
    ]
  }
];

export const aiGenerationPrompts = {
  'startup_pitch': {
    title: 'Startup Pitch Deck',
    slides: [
      { heading: 'Problem', content: 'Current solutions are expensive, slow, and difficult to use. 73% of users struggle with existing platforms.' },
      { heading: 'Solution', content: 'Our AI-powered platform reduces time-to-value by 80% with intuitive automation and smart workflows.' },
      { heading: 'Market Size', content: 'Total Addressable Market: $45B\nServiceable Available Market: $12B\nGrowing at 25% annually' },
      { heading: 'Business Model', content: 'Freemium SaaS with enterprise plans\n• Free: Up to 3 projects\n• Pro: $29/month\n• Enterprise: Custom pricing' },
      { heading: 'Traction', content: '• 10,000+ active users\n• $2.1M ARR\n• 150% net revenue retention\n• Partnerships with Fortune 500 companies' },
      { heading: 'Ask', content: 'Seeking $5M Series A to scale team and accelerate product development' }
    ]
  },
  'quarterly_review': {
    title: 'Q4 Business Review',
    slides: [
      { heading: 'Executive Summary', content: 'Strong performance across all key metrics with 35% revenue growth and successful product launches.' },
      { heading: 'Financial Performance', content: 'Revenue: $12.5M (+35% YoY)\nGross Margin: 82%\nOperating Margin: 18%\nCash Position: $8.2M' },
      { heading: 'Key Achievements', content: '• Launched 3 major product features\n• Expanded to 2 new markets\n• Grew team by 40%\n• Achieved 95% customer satisfaction' },
      { heading: 'Market Position', content: 'Gained 8% market share, recognized as industry leader by Gartner, featured in major publications.' },
      { heading: 'Looking Forward', content: 'Q1 Focus: International expansion, AI integration, strategic partnerships, and team scaling.' }
    ]
  },
  'product_strategy': {
    title: 'Product Strategy 2024',
    slides: [
      { heading: 'Product Vision', content: 'Building the future of collaborative work through intelligent automation and seamless user experiences.' },
      { heading: 'User Research Insights', content: 'Users want faster workflows (87%), better integrations (76%), and mobile-first experiences (65%).' },
      { heading: 'Feature Roadmap', content: 'Q1: AI Assistant\nQ2: Mobile App\nQ3: Advanced Analytics\nQ4: Enterprise Security' },
      { heading: 'Success Metrics', content: 'User Engagement: +40%\nFeature Adoption: >60%\nCustomer Satisfaction: >4.5/5\nChurn Rate: <5%' },
      { heading: 'Resource Requirements', content: '8 Engineers, 3 Designers, 2 Product Managers\nBudget: $2.5M\nTimeline: 12 months' }
    ]
  }
};