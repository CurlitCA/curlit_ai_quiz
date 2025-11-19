import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Helper function to send email asynchronously
async function sendEmailAsync(email: string, name: string, response: AIResponse, source: string | null) {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    // Call the send-results-email Edge Function
    const emailFunctionUrl = `${supabaseUrl}/functions/v1/send-results-email`;
    
    await fetch(emailFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseServiceKey}`,
      },
      body: JSON.stringify({
        email,
        name,
        results: response,
        source
      }),
    });
  } catch (error) {
    console.error('Error calling email function:', error);
    throw error;
  }
}

interface QuizAnswer {
  [questionId: number]: string;
}

interface RequestBody {
  answers: QuizAnswer;
  name: string;
  email: string;
  phone: string;
  source?: string;
}

interface ProductRecommendation {
  id: string;
  name: string;
  reason: string;
}

interface RoutineStep {
  stepNumber: number;
  title: string;
  instruction: string;
}

interface ProductInstruction {
  title: string;
  steps: string[];
}

interface AIResponse {
  recommendedProducts: string[];
  hairTypeName?: string;
  hairTypeDescription?: string;
  routineSteps?: RoutineStep[];
  productInstructions?: { [productId: string]: ProductInstruction };
  upsellMessage: string;
  hairType?: string;
}

// Product mapping
const PRODUCTS = {
  'wave-perfection-duo': {
    name: 'Wave Perfection Duo',
    description: 'Wavy Leave-In Conditioner + Ultimate Hair Gel',
    price: 58.00,
    targetHairTypes: ['2A', '2B', '2C']
  },
  'curl-perfection-duo': {
    name: 'Curl Perfection Duo',
    description: 'Curly Leave-In Conditioner + Ultimate Hair Gel',
    price: 52.00,
    targetHairTypes: ['3A', '3B', '3C', '4A', '4B']
  },
  'wavy-leave-in': {
    name: 'Wavy Leave-In Conditioner',
    description: 'Lightweight hydration for wavy hair',
    price: 30.00,
    targetHairTypes: ['2A', '2B', '2C']
  },
  'curly-leave-in': {
    name: 'Curly Leave-In Conditioner',
    description: 'Deep hydration for curly and coily hair',
    price: 30.00,
    targetHairTypes: ['3A', '3B', '3C', '4A', '4B']
  },
  'hair-gel': {
    name: 'Ultimate Hair Gel',
    description: 'Strong hold and shine for all curl types',
    price: 28.00,
    targetHairTypes: ['2A', '2B', '2C', '3A', '3B', '3C', '4A', '4B']
  }
};

// Analyze answers to determine hair type
function analyzeHairType(answers: QuizAnswer): string {
  let score = 0;
  
  // Question 1: Hair behavior after washing
  const q1 = answers[1];
  if (q1?.includes('straight')) score += 0;
  else if (q1?.includes('S-waves')) score += 1;
  else if (q1?.includes('curls or ringlets')) score += 2;
  else if (q1?.includes('tight, coily')) score += 3;
  
  // Question 2: Wet hair appearance
  const q2 = answers[2];
  if (q2?.includes('straight')) score += 0;
  else if (q2?.includes('Loose, well-defined waves')) score += 1;
  else if (q2?.includes('Well-defined curls')) score += 2;
  else if (q2?.includes('Very tight curls')) score += 3;
  
  // Question 3: Humidity reaction
  const q3 = answers[3];
  if (q3?.includes('Stays mostly straight')) score += 0;
  else if (q3?.includes('Slight frizz, but waves hold')) score += 1;
  else if (q3?.includes('Shrinks a little')) score += 2;
  else if (q3?.includes('Shrinks a lot')) score += 3;
  
  // Question 4: Root behavior
  const q4 = answers[4];
  if (q4?.includes('Flat and straight')) score += 0;
  else if (q4?.includes('Slightly lifted')) score += 1;
  else if (q4?.includes('Naturally voluminous')) score += 2;
  else if (q4?.includes('Full, dense, and shrinks')) score += 3;
  
  // Question 5: Morning hair
  const q5 = answers[5];
  if (q5?.includes('Mostly straight')) score += 0;
  else if (q5?.includes('messy and flat, waves lose')) score += 1;
  else if (q5?.includes('Frizzy and undefined')) score += 2;
  else if (q5?.includes('Dry, shrunken')) score += 3;
  
  // Question 6: Dry brushing behavior
  const q6 = answers[6];
  if (q6?.includes('Stays straight')) score += 0;
  else if (q6?.includes('Becomes puffy and loses definition')) score += 1;
  else if (q6?.includes('Frizzes up and loses curl')) score += 2;
  else if (q6?.includes('extremely puffy')) score += 3;
  
  // Question 7: Style holding
  const q7 = answers[7];
  if (q7?.includes('stays in place all day')) score += 0;
  else if (q7?.includes('Holds for a few hours')) score += 1;
  else if (q7?.includes('Needs product to stay')) score += 2;
  else if (q7?.includes('Hard to straighten')) score += 3;
  
  // Question 8: Finger combing
  const q8 = answers[8];
  if (q8?.includes('slide through easily')) score += 0;
  else if (q8?.includes('Some resistance')) score += 1;
  else if (q8?.includes('get caught in some curls')) score += 2;
  else if (q8?.includes('completely stuck')) score += 3;
  
  // Determine hair type based on score (0-24 range)
  const avgScore = score / 8;
  
  if (avgScore < 0.5) return '1A'; // Straight
  else if (avgScore < 1.5) return '2A'; // Wavy
  else if (avgScore < 2.0) return '2B-2C'; // Wavy
  else if (avgScore < 2.5) return '3A'; // Curly
  else if (avgScore < 3.0) return '3B-3C'; // Curly
  else return '4A-4B'; // Coily
}

// Generate product recommendations based on hair type (NO DUO PRODUCTS)
function getProductRecommendations(hairType: string): string[] {
  const recommendations: string[] = [];
  
  if (hairType.startsWith('2')) {
    // Wavy hair - recommend individual products
    recommendations.push('wavy-leave-in');
    recommendations.push('hair-gel');
  } else if (hairType.startsWith('3') || hairType.startsWith('4')) {
    // Curly/Coily hair - recommend individual products
    recommendations.push('curly-leave-in');
    recommendations.push('hair-gel');
  } else {
    // Straight hair (1A) - can use wavy products or basic care
    recommendations.push('wavy-leave-in');
  }
  
  return recommendations;
}

// Get hair type name
function getHairTypeName(hairType: string): string {
  if (hairType.startsWith('1')) return 'Straight Hair';
  if (hairType.startsWith('2')) return 'Wavy Hair';
  if (hairType.startsWith('3')) return 'Curly Hair';
  if (hairType.startsWith('4')) return 'Coily Hair';
  return 'Your Hair Type';
}

// Get hair type description
function getHairTypeDescription(hairType: string): string {
  if (hairType.startsWith('1')) {
    return 'Your strands are sleek and smooth, with little to no curl pattern. Straight hair can be prone to looking flat or oily if over-styled or over-washed.';
  }
  if (hairType.startsWith('2')) {
    return 'Your hair has loose S-waves that need gentle care and definition. Wavy hair benefits from lightweight products that enhance natural texture without weighing it down.';
  }
  if (hairType.startsWith('3')) {
    return 'Your hair forms well-defined curls and ringlets. Curly hair needs extra moisture and definition to maintain its shape and prevent frizz.';
  }
  if (hairType.startsWith('4')) {
    return 'Your hair has tight, coily patterns that require intense moisture and gentle handling. Coily hair needs rich hydration and protective styling.';
  }
  return 'Your hair has unique characteristics that deserve personalized care.';
}

// Get default routine steps
function getDefaultRoutineSteps(hairType: string): RoutineStep[] {
  if (hairType.startsWith('1')) {
    return [
      { stepNumber: 1, title: 'Wash', instruction: 'Wash every 2-3 days to keep your scalp fresh. Choose a gentle shampoo to maintain natural shine.' },
      { stepNumber: 2, title: 'Condition', instruction: 'Apply conditioner mainly to the ends to avoid weighing your hair down. Avoid detangling while wet to prevent split ends.' },
      { stepNumber: 3, title: 'Hydrate', instruction: 'Use a small amount of our wavy leave-in conditioner to add softness. Focus on the mid-lengths and ends.' },
      { stepNumber: 4, title: 'Style', instruction: 'Apply a thin layer of our gel to tame flyaways, smooth edges, or add light hold to sleek styles.' }
    ];
  }
  if (hairType.startsWith('2')) {
    return [
      { stepNumber: 1, title: 'Wash', instruction: 'Wash every 2-3 days to keep your scalp fresh. Choose a gentle shampoo to maintain natural shine.' },
      { stepNumber: 2, title: 'Condition', instruction: 'Apply conditioner mainly to the ends to avoid weighing your hair down. Avoid detangling while wet to prevent split ends.' },
      { stepNumber: 3, title: 'Hydrate', instruction: 'Use a small amount of our wavy leave-in conditioner to add softness. Focus on the mid-lengths and ends.' },
      { stepNumber: 4, title: 'Style', instruction: 'Apply a thin layer of our gel to tame flyaways, smooth edges, or add light hold to sleek styles.' }
    ];
  }
  return [
    { stepNumber: 1, title: 'Wash', instruction: 'Wash every 3-4 days to maintain natural oils. Use a sulfate-free shampoo to preserve curl definition.' },
    { stepNumber: 2, title: 'Condition', instruction: 'Apply conditioner from mid-lengths to ends. Detangle gently with a wide-tooth comb while conditioner is in.' },
    { stepNumber: 3, title: 'Hydrate', instruction: 'Apply leave-in conditioner to damp hair, focusing on ends. Use praying hands method for even distribution.' },
    { stepNumber: 4, title: 'Style', instruction: 'Apply gel using scrunching motion or praying hands. Air dry or diffuse for volume and definition.' }
  ];
}

// Get default product instructions
function getDefaultProductInstructions(productIds: string[]): { [productId: string]: ProductInstruction } {
  const instructions: { [productId: string]: ProductInstruction } = {};
  
  productIds.forEach((id) => {
    if (id === 'wavy-leave-in') {
      instructions[id] = {
        title: 'How to use Wavy Leave-In Conditioner',
        steps: [
          'Start with wet hair - Make sure to section the hair and reapply water so it is soaking wet',
          'Apply a small amount - Take a dime size amount of leave-in conditioner and distribute evenly through your hair, focusing on the mid-lengths and ends',
          'Brush the product through - Use brush comb through the hair to make sure the product is distributed',
          'Lock in the moisture - Follow with Curlit\'s styling hair gel Holdin\' You Tight to enhance wave hold, reduce frizz, and boost definition',
          'Style as desired - Either scrunch, brush styling or finger coiling',
          'Air dry or diffuse - Let your hair air dry naturally or use a diffuser for more volume'
        ]
      };
    } else if (id === 'curly-leave-in') {
      instructions[id] = {
        title: 'How to use Curly Leave-In Conditioner',
        steps: [
          'Start with wet hair - Make sure to section the hair and reapply water so it is soaking wet',
          'Apply a small amount - Take a dime size amount of leave-in conditioner and distribute evenly through your hair, focusing on the mid-lengths and ends',
          'Brush the product through - Use brush comb through the hair to make sure the product is distributed',
          'Lock in the moisture - Follow with Curlit\'s styling hair gel Holdin\' You Tight to enhance curl hold, reduce frizz, and boost definition',
          'Style as desired - Either scrunch, brush styling or finger coiling',
          'Air dry or diffuse - Let your hair air dry naturally or use a diffuser for more volume'
        ]
      };
    } else if (id === 'hair-gel') {
      instructions[id] = {
        title: 'How to use Ultimate Hair Gel',
        steps: [
          'Start with wet hair - Section your hair and reapply water to ensure it\'s soaking wet',
          'Apply your leave-in conditioner first - Distribute a small amount evenly through your mid-lengths and ends, then brush to ensure even coverage',
          'Apply the gel - Take a small amount of Curlit Gel and distribute it evenly over your hair using the \'praying hands\' method or scrunching for enhanced curl definition',
          'Style as desired - Whether you prefer scrunching, brush styling, or finger coiling, shape your waves or curls to your liking',
          'Air dry or diffuse - Let your hair dry naturally for a soft finish, or use a diffuser to enhance volume and definition',
          'Break the cast (if needed) - Once dry, gently scrunch your hair to soften the hold for touchable, frizz-free curls'
        ]
      };
    }
  });
  
  return instructions;
}

// Generate upsell message
function generateUpsellMessage(hairType: string, recommendations: string[]): string {
  const productNames = recommendations.map(id => PRODUCTS[id]?.name).filter(Boolean);
  
  if (recommendations.length === 1) {
    const product = PRODUCTS[recommendations[0]];
    if (product) {
      return `Based on your ${hairType} hair type, we've carefully selected the ${product.name} for you. This product is specifically formulated to address your hair's unique needs - providing the perfect balance of hydration, definition, and hold.`;
    }
  }
  
  return `Perfect! We've matched you with products specifically designed for ${hairType} hair. These formulations will transform your hair routine, giving you the definition, moisture, and hold you've been looking for.`;
}

Deno.serve(async (req: Request) => {
  try {
    // Handle CORS
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        },
      });
    }

    // Get user_id from Authorization header
    const authHeader = req.headers.get('Authorization');
    let userId: string | null = null;
    
    if (authHeader) {
      try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
        const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
        const supabase = createClient(supabaseUrl, supabaseAnonKey, {
          global: {
            headers: { Authorization: authHeader }
          }
        });
        
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (!userError && user) {
          userId = user.id;
        }
      } catch (error) {
        console.error('Error getting user from auth header:', error);
        // Continue without user_id if auth fails
      }
    }

    const body: RequestBody = await req.json();
    const { answers, name, email, phone } = body;

    if (!answers || !name || !email || !phone) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { 
          status: 400,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      );
    }

    // Analyze hair type
    const hairType = analyzeHairType(answers);
    
    // Get product recommendations
    let recommendedProducts = getProductRecommendations(hairType);
    
    // Call OpenAI API for enhanced recommendations and upsell
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    
    if (openaiApiKey) {
      try {
        const prompt = `You are a hair care expert analyzing a customer's hair quiz responses. 

Customer's hair type: ${hairType}

Quiz Answers:
${Object.entries(answers).map(([q, a]) => `Q${q}: ${a}`).join('\n')}

Available Products (use EXACT product IDs - NO DUO PRODUCTS):
1. wavy-leave-in ($30 CAD) - Wavy Leave-In Conditioner - For 2A-2C hair and straight hair
2. curly-leave-in ($30 CAD) - Curly Leave-In Conditioner - For 3A-4B hair
3. hair-gel ($28 CAD) - Ultimate Hair Gel - For all curl types and straight hair

IMPORTANT RULES:
- DO NOT recommend duo products (wave-perfection-duo or curl-perfection-duo) - they are removed from recommendations
- Recommend 1-2 individual products based on hair type
- For wavy hair (2A-2C): Recommend wavy-leave-in and/or hair-gel
- For curly/coily hair (3A-4B): Recommend curly-leave-in and/or hair-gel
- For straight hair (1A): Can recommend wavy-leave-in and/or hair-gel
- You MUST use the EXACT product IDs listed above

Respond in JSON format with step-by-step routine instructions:
{
  "recommendedProducts": ["wavy-leave-in", "hair-gel"],
  "hairTypeName": "Wavy Hair",
  "hairTypeDescription": "Your hair has loose S-waves that need gentle care and definition. Wavy hair benefits from lightweight products that enhance natural texture without weighing it down.",
  "routineSteps": [
    {
      "stepNumber": 1,
      "title": "Wash",
      "instruction": "Wash every 2-3 days to keep your scalp fresh. Choose a gentle shampoo to maintain natural shine."
    },
    {
      "stepNumber": 2,
      "title": "Condition",
      "instruction": "Apply conditioner mainly to the ends to avoid weighing your hair down. Avoid detangling while wet to prevent split ends."
    },
    {
      "stepNumber": 3,
      "title": "Hydrate",
      "instruction": "Use a small amount of our wavy leave-in conditioner to add softness. Focus on the mid-lengths and ends."
    },
    {
      "stepNumber": 4,
      "title": "Style",
      "instruction": "Apply a thin layer of our gel to tame flyaways, smooth edges, or add light hold to sleek styles."
    }
  ],
  "productInstructions": {
    "wavy-leave-in": {
      "title": "How to use Wavy Leave-In Conditioner",
      "steps": [
        "Start with wet hair - Make sure to section the hair and reapply water so it is soaking wet",
        "Apply a small amount - Take a dime size amount of leave-in conditioner and distribute evenly through your hair, focusing on the mid-lengths and ends",
        "Brush the product through - Use brush comb through the hair to make sure the product is distributed",
        "Lock in the moisture - Follow with Curlit's styling hair gel Holdin' You Tight to enhance wave hold, reduce frizz, and boost definition",
        "Style as desired - Either scrunch, brush styling or finger coiling",
        "Air dry or diffuse - Let your hair air dry naturally or use a diffuser for more volume"
      ]
    },
    "hair-gel": {
      "title": "How to use Ultimate Hair Gel",
      "steps": [
        "Start with wet hair - Section your hair and reapply water to ensure it's soaking wet",
        "Apply your leave-in conditioner first - Distribute a small amount evenly through your mid-lengths and ends, then brush to ensure even coverage",
        "Apply the gel - Take a small amount of Curlit Gel and distribute it evenly over your hair using the 'praying hands' method or scrunching for enhanced curl definition",
        "Style as desired - Whether you prefer scrunching, brush styling, or finger coiling, shape your waves or curls to your liking",
        "Air dry or diffuse - Let your hair dry naturally for a soft finish, or use a diffuser to enhance volume and definition",
        "Break the cast (if needed) - Once dry, gently scrunch your hair to soften the hold for touchable, frizz-free curls"
      ]
    }
  },
  "upsellMessage": "A compelling, personalized upsell message (2-3 sentences) that explains why these products are perfect for them and encourages purchase. Be enthusiastic and highlight benefits!"
}`;

        const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openaiApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: 'You are a hair care expert and sales professional. Always recommend the best products and upsell when appropriate. Respond only with valid JSON.'
              },
              {
                role: 'user',
                content: prompt
              }
            ],
            temperature: 0.7,
            response_format: { type: 'json_object' }
          }),
        });

        if (openaiResponse.ok) {
          const openaiData = await openaiResponse.json();
          const aiContent = JSON.parse(openaiData.choices[0].message.content);
          
          if (aiContent.recommendedProducts && aiContent.recommendedProducts.length > 0) {
            // Map product names to IDs if OpenAI returns names instead of IDs
            const nameToIdMap: { [key: string]: string } = {
              'Wave Perfection Duo': 'wave-perfection-duo',
              'Curl Perfection Duo': 'curl-perfection-duo',
              'Wavy Leave-In Conditioner': 'wavy-leave-in',
              'Curly Leave-In Conditioner': 'curly-leave-in',
              'Ultimate Hair Gel': 'hair-gel',
              'Hair Gel': 'hair-gel'
            };
            
            recommendedProducts = aiContent.recommendedProducts.map((product: string) => {
              // If it's already an ID, return it
              if (product.includes('-')) {
                return product;
              }
              // Otherwise, try to map the name to an ID
              return nameToIdMap[product] || product;
            }).filter((id: string) => id); // Remove any undefined/null values
            
            // CRITICAL: Remove any duo products if they somehow got recommended
            const duoProducts = ['wave-perfection-duo', 'curl-perfection-duo'];
            recommendedProducts = recommendedProducts.filter((id: string) => !duoProducts.includes(id));
          }
          
          if (aiContent.upsellMessage) {
            // Use AI-generated response with all the new fields
            const response: AIResponse = {
              recommendedProducts,
              hairTypeName: aiContent.hairTypeName || getHairTypeName(hairType),
              hairTypeDescription: aiContent.hairTypeDescription || getHairTypeDescription(hairType),
              routineSteps: aiContent.routineSteps || [],
              productInstructions: aiContent.productInstructions || {},
              upsellMessage: aiContent.upsellMessage,
              hairType
            };
            
            // Save to database with full AI response data
            const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
            const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
            const supabase = createClient(supabaseUrl, supabaseKey);
            
            const { error: dbError } = await supabase.from('quiz_responses').insert({
              user_id: userId,
              name,
              email,
              phone,
              answers,
              recommended_products: recommendedProducts,
              hair_type_name: response.hairTypeName,
              hair_type_description: response.hairTypeDescription,
              routine_steps: response.routineSteps,
              product_instructions: response.productInstructions,
              upsell_message: response.upsellMessage,
              hair_type: response.hairType
            });
            
            if (dbError) {
              console.error('Database insert error:', dbError);
            } else {
              // Send email asynchronously (don't wait for it)
              sendEmailAsync(email, name, response, body.source || null).catch(err => {
                console.error('Email sending error:', err);
                // Don't fail the request if email fails
              });
            }
            
            return new Response(
              JSON.stringify(response),
              {
                headers: {
                  'Content-Type': 'application/json',
                  'Access-Control-Allow-Origin': '*',
                },
              }
            );
          }
        }
      } catch (error) {
        console.error('OpenAI API error:', error);
        // Fall through to default recommendations
      }
    }
    
    // Fallback: Use default recommendations
    const upsellMessage = generateUpsellMessage(hairType, recommendedProducts);
    
    const response: AIResponse = {
      recommendedProducts,
      hairTypeName: getHairTypeName(hairType),
      hairTypeDescription: getHairTypeDescription(hairType),
      routineSteps: getDefaultRoutineSteps(hairType),
      productInstructions: getDefaultProductInstructions(recommendedProducts),
      upsellMessage,
      hairType
    };
    
    // Save to database with full AI response data
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    const { error: dbError } = await supabase.from('quiz_responses').insert({
      user_id: userId,
      name,
      email,
      phone,
      answers,
      recommended_products: recommendedProducts,
      hair_type_name: response.hairTypeName,
      hair_type_description: response.hairTypeDescription,
      routine_steps: response.routineSteps,
      product_instructions: response.productInstructions,
      upsell_message: response.upsellMessage,
      hair_type: response.hairType
    });
    
    if (dbError) {
      console.error('Database insert error:', dbError);
    } else {
      // Send email asynchronously (don't wait for it)
      sendEmailAsync(email, name, response, body.source || null).catch(err => {
        console.error('Email sending error:', err);
        // Don't fail the request if email fails
      });
    }
    
    return new Response(
      JSON.stringify(response),
      {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  }
});

