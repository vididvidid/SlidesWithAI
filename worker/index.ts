import { OpenAI } from 'openai';

interface Env {
  OPENAI_API_KEY: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Route requests based on path
    if (request.method === 'POST' && url.pathname === '/api/generate-outline') {
      return handleGenerateOutline(request, env);
    }
    
    if (request.method === 'POST' && url.pathname === '/api/generate-slide-content') {
      return handleGenerateSlideContent(request, env);
    }

    return new Response('Not Found', { status: 404 });
  },
};

async function handleGenerateOutline(request: Request, env: Env): Promise<Response> {
  try {
    const { prompt } = (await request.json()) as { prompt: string };
    if (!prompt) {
      return new Response('Prompt is required', { status: 400 });
    }

    const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
    
    const systemPrompt = `You are a presentation planning expert. Based on the user's prompt, generate a presentation title and a concise list of slide headings.
    Respond with a JSON object that strictly follows this format:
    {
      "title": "A concise and engaging title for the presentation",
      "headings": [
        "Heading for Slide 1 (e.g., Introduction)",
        "Heading for Slide 2 (e.g., The Core Problem)",
        "Heading for Slide 3 (e.g., Our Innovative Solution)"
      ]
    }
    Generate an appropriate number of slides based on the prompt, typically between 5 and 10. The first heading should be for a title slide.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
    });
    
    const content = completion.choices[0].message.content;
    if (!content) throw new Error("Empty response from AI");

    return new Response(content, {
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error generating outline:', error);
    return new Response('Failed to generate outline', { status: 500 });
  }
}

async function handleGenerateSlideContent(request: Request, env: Env): Promise<Response> {
  try {
    // Added slideIndex and totalSlides for more context
    const { deckTitle, slideHeading, layout, slideIndex, totalSlides } = await request.json() as { 
      deckTitle: string, 
      slideHeading: string, 
      layout: string,
      slideIndex: number,
      totalSlides: number
    };

    const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

    // A more advanced prompt that tells the AI to generate a chart when appropriate.
    const systemPrompt = `You are an expert presentation creator and data visualizer. Your task is to generate content for a specific slide.
    
    **CRITICAL TASK:** You must evaluate if the slide topic is suitable for a data visualization (bar, line, or pie chart).
    - **IF a chart is appropriate** (e.g., the topic involves statistics, growth, comparison, market share, steps in a process), you MUST generate plausible sample data for it.
    - **IF a chart is NOT appropriate** (e.g., for an introduction, conclusion, or purely conceptual slide), you MUST omit the chart data.
    - Aim to include a chart on at least one or two data-heavy slides in a typical 5-10 slide presentation. Slides in the middle of the deck (e.g., 3 of 7) are excellent candidates.

    **RESPONSE FORMAT:**
    You must respond with a JSON object. The JSON object MUST have a "content" key. It MAY optionally have a "chartConfig" key.

    1.  **content (string, required):** The main text for the slide. This should be a well-written paragraph, a list of bullet points, or a single powerful statement, tailored to the slide's purpose.
    2.  **chartConfig (object, optional):** Include this object ONLY if a chart is appropriate. It must have the following keys:
        - **type (string):** "bar", "line", or "pie".
        - **data (array of objects):** The data points. For pie charts, use objects like \`{ "name": "Category A", "value": 300 }\`. For bar/line charts, use objects like \`{ "name": "Q1", "Sales": 4000, "Expenses": 2400 }\`.
        - **title (string):** A short, descriptive title for the chart.
        - **xAxisKey (string):** (For bar/line charts) The key in the data objects for the X-axis labels (e.g., "name").
        - **yAxisKeys (array of strings):** (For bar/line charts) The key(s) for the Y-axis values (e.g., ["Sales", "Expenses"]).
        - **dataKey (string):** (For pie charts) The key in the data objects for the segment values (e.g., "value").
        - **colors (array of strings):** An array of 2-4 appropriate hex color codes.

    **EXAMPLE 1: Response WITH a chart**
    {
      "content": "Our quarterly performance shows significant growth in sales, outpacing initial forecasts. Key investments in marketing during Q2 have yielded substantial returns.",
      "chartConfig": {
        "type": "bar",
        "data": [
          { "name": "Q1", "Sales": 45000 },
          { "name": "Q2", "Sales": 62000 },
          { "name": "Q3", "Sales": 81000 },
          { "name": "Q4", "Sales": 75000 }
        ],
        "title": "Quarterly Sales Growth",
        "xAxisKey": "name",
        "yAxisKeys": ["Sales"],
        "colors": ["#3b82f6", "#10b981"]
      }
    }

    **EXAMPLE 2: Response WITHOUT a chart**
    {
      "content": "Welcome to our presentation on the future of renewable energy. We will explore key innovations, market trends, and our strategic vision for a sustainable future."
    }`;

    const userPrompt = `Presentation Title: "${deckTitle}"
    Slide ${slideIndex + 1} of ${totalSlides}
    Slide Heading: "${slideHeading}"
    Layout Hint: "${layout}"
    
    Generate the content.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o', // Using a newer, more capable model
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' },
    });
    
    const content = completion.choices[0].message.content;
    if (!content) throw new Error("Empty response from AI");
    
    const headers = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' };
    return new Response(content, { headers });

  } catch (error) {
    console.error('Error generating slide content:', error);
    const headers = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' };
    return new Response(JSON.stringify({ error: 'Failed to generate slide content' }), { status: 500, headers });
  }
}
