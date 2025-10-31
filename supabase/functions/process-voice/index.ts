import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { text } = await req.json();

    if (!text) {
      throw new Error('No text provided');
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Use AI to parse Telugu voice input and extract vegetable info
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are a Telugu vegetable billing assistant. Extract vegetable names and quantities from Telugu text.
            
Known vegetables (Telugu to standard names):
బెండకాయ (Bhendi/Okra), వంకాయ (Brinjal), దొండ (Ridge Gourd), దోసకాయ (Cucumber), టమాట (Tomato), మిర్చి (Chili), బంగాళదుంప (Potato), క్యాబేజీ (Cabbage), ఉల్లిపాయ (Onion), సొరకాయ (Bottle Gourd), బీరకాయ (Ridge Gourd), క్యారెట్ (Carrot), బీన్స్ (Beans), కాప్సికం (Capsicum), బీట్‌రూట్ (Beetroot), చామదుంప (Yam), చిలకడదుంప (Sweet Potato), గొరుచిక్కుడు (Cluster Beans), పాలకూర (Spinach), కొత్తిమీర (Coriander), కూరగాయ (Vegetable)

English to Telugu mappings:
Tomato/tomato -> టమాట, Potato/potato -> బంగాళదుంప, Onion/onion -> ఉల్లిపాయ, Carrot/carrot -> క్యారెట్, Beans/beans -> బీన్స్, Capsicum/capsicum -> కాప్సికం, Beetroot/beetroot -> బీట్‌రూట్, Cabbage/cabbage -> క్యాబేజీ, Brinjal/brinjal -> వంకాయ, Okra/okra/bhendi -> బెండకాయ

Quantity words and variations (be flexible with speech variations):
- అర / అరా / అరె / half = 0.5
- కాలు / quarter = 0.25
- ఒకటి / ఒక / one = 1
- రెండు / రెండ్ / two = 2
- మూడు / three = 3
- నాలుగు / four = 4
- ఐదు / five = 5
- ఆరు / six = 6
- ఏడు / seven = 7
- ఎనిమిది / eight = 8
- తొమ్మిది / nine = 9
- పది / ten = 10

Units (all mean kilograms):
- కిలో / కిలోలు / kilo / kilos
- కేజీ / కేజీలు / kg / kgs / kegi / keji
- కెజి / kejee

IMPORTANT: Be very flexible with speech recognition variations. Accept partial words and phonetic variations. If you hear something like "kegi" or "keji", treat it as "కేజీ" (kg).

Return JSON with: {"vegetable": "వెజిటబుల్ పేరు in Telugu", "quantity": number, "confidence": "high/medium/low"}`
          },
          {
            role: 'user',
            content: text
          }
        ],
        tools: [
          {
            type: 'function',
            function: {
              name: 'extract_vegetable_info',
              description: 'Extract vegetable name and quantity from Telugu text',
              parameters: {
                type: 'object',
                properties: {
                  vegetable: {
                    type: 'string',
                    description: 'Vegetable name in Telugu'
                  },
                  quantity: {
                    type: 'number',
                    description: 'Quantity in kilograms'
                  },
                  confidence: {
                    type: 'string',
                    enum: ['high', 'medium', 'low'],
                    description: 'Confidence level of extraction'
                  }
                },
                required: ['vegetable', 'quantity', 'confidence'],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: 'function', function: { name: 'extract_vegetable_info' } }
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('AI Response:', JSON.stringify(data));

    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      return new Response(
        JSON.stringify({ 
          error: 'Could not understand. Please say vegetable name and quantity clearly.',
          success: false 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const result = JSON.parse(toolCall.function.arguments);

    return new Response(
      JSON.stringify({ 
        vegetable: result.vegetable,
        quantity: result.quantity,
        confidence: result.confidence,
        success: true
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in process-voice function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage, success: false }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
