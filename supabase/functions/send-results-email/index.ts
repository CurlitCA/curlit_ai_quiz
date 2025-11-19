import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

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

interface RequestBody {
  email: string;
  name: string;
  results: AIResponse;
  source?: string | null;
}

interface Product {
  id: string;
  name: string;
  price: number;
  currency: string;
  description: string;
  image_url: string | null;
  variant_id: string | null;
}

// Generate HTML email template
function generateEmailTemplate(
  name: string,
  results: AIResponse,
  products: Product[],
  productUrls: { [productId: string]: string }
): string {
  const primaryColor = '#771473';
  const secondaryColor = '#FBAD18';
  
  // Helper function to get cart URL for a product
  const getProductCartUrl = (product: Product, productUrl: string): string => {
    if (product.variant_id) {
      // Use cart URL format: https://curlit.ca/cart/variant_id:quantity
      return `https://curlit.ca/cart/${product.variant_id}:1`;
    }
    // Fallback to product URL if no variant_id
    return productUrl || '#';
  };
  
  // Helper function to build "Add All to Cart" URL
  const buildAddAllToCartUrl = (products: Product[]): string | null => {
    const cartItems: string[] = [];
    products.forEach((product) => {
      if (product.variant_id) {
        cartItems.push(`${product.variant_id}:1`);
      }
    });
    if (cartItems.length > 0) {
      return `https://curlit.ca/cart/${cartItems.join(',')}`;
    }
    return null;
  };
  
  // Generate mobile-optimized product cards HTML
  const productCards = results.recommendedProducts.map((productId) => {
    const product = products.find(p => p.id === productId);
    if (!product) return '';
    
    const productUrl = productUrls[productId] || '#';
    const cartUrl = getProductCartUrl(product, productUrl);
    
    return `
      <tr>
        <td style="padding: 0 0 24px 0;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border: 1px solid #eeeeee; border-radius: 12px; overflow: hidden;">
            <tr>
              <td style="padding: 0;">
                ${product.image_url ? `
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td align="center" style="padding: 20px 20px 0 20px;">
                        <img src="${product.image_url}" alt="${product.name}" style="width: 100%; max-width: 280px; height: auto; border-radius: 8px; display: block;" />
                      </td>
                    </tr>
                  </table>
                ` : ''}
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding: 20px;">
                      <h3 style="color: ${primaryColor}; font-size: 22px; font-weight: bold; margin: 0 0 10px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.3;">
                        ${product.name}
                      </h3>
                      <p style="color: #666666; font-size: 15px; margin: 0 0 16px 0; line-height: 1.5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                        ${product.description.length > 120 ? product.description.substring(0, 120) + '...' : product.description}
                      </p>
                      <p style="color: ${primaryColor}; font-size: 28px; font-weight: bold; margin: 0 0 20px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                        $${product.price.toFixed(2)} ${product.currency}
                      </p>
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td align="center">
                            <a href="${cartUrl}" style="display: inline-block; background: ${primaryColor}; color: #ffffff; text-decoration: none; padding: 16px 32px; border-radius: 10px; font-weight: bold; font-size: 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; min-width: 200px; text-align: center;">
                              Add to Cart →
                            </a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `;
  }).join('');

  // Generate mobile-optimized routine steps HTML (show only first 2 steps)
  const routineStepsHtml = results.routineSteps && results.routineSteps.length > 0 ? `
    <tr>
      <td style="padding: 0 0 28px 0;">
        <h2 style="color: ${primaryColor}; font-size: 22px; font-weight: bold; margin: 0 0 20px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          Your Personal Routine
        </h2>
        <table width="100%" cellpadding="0" cellspacing="0">
          ${results.routineSteps.slice(0, 2).map(step => `
            <tr>
              <td style="padding-bottom: 16px;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8f8f8; border-radius: 10px; padding: 16px;">
                  <tr>
                    <td width="44" style="vertical-align: top;">
                      <div style="background: ${primaryColor}; color: #ffffff; width: 40px; height: 40px; border-radius: 50%; text-align: center; line-height: 40px; font-weight: bold; font-size: 18px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                        ${step.stepNumber}
                      </div>
                    </td>
                    <td style="vertical-align: top; padding-left: 14px;">
                      <h3 style="color: #333333; font-size: 18px; font-weight: bold; margin: 0 0 6px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                        ${step.title}
                      </h3>
                      <p style="color: #666666; font-size: 15px; margin: 0; line-height: 1.6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                        ${step.instruction}
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          `).join('')}
        </table>
      </td>
    </tr>
  ` : '';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <meta name="x-apple-disable-message-reformatting">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Your Personalized Hair Care Results | Curlit</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td {font-family: Arial, sans-serif !important;}
  </style>
  <![endif]-->
</head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 0;">
    <tr>
      <td align="center" style="padding: 20px 15px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 100%; background-color: #ffffff; border-radius: 0; overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; font-size: 28px; font-weight: bold; margin: 0 0 8px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.2;">
                The Verdict's In
              </h1>
              <p style="color: #ffffff; font-size: 18px; margin: 0; opacity: 0.95; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                Your Hair's Got a Type
              </p>
            </td>
          </tr>
          
          <!-- Hair Type Section -->
          <tr>
            <td style="padding: 30px 20px;">
              <div style="display: inline-block; background-color: ${primaryColor}15; padding: 8px 16px; border-radius: 20px; margin-bottom: 16px;">
                <span style="color: ${primaryColor}; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                  Your Hair Type
                </span>
              </div>
              <h2 style="color: ${primaryColor}; font-size: 32px; font-weight: bold; margin: 0 0 14px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.2;">
                ${results.hairTypeName || 'Your Hair Type'}
              </h2>
              <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                ${results.hairTypeDescription || 'Your hair has unique characteristics that deserve personalized care.'}
              </p>
            </td>
          </tr>
          
          <!-- Routine Steps -->
          ${routineStepsHtml}
          
          <!-- Products Section -->
          <tr>
            <td style="padding: 0 20px 28px 20px;">
              <h2 style="color: ${primaryColor}; font-size: 24px; font-weight: bold; margin: 0 0 24px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                Your Recommended Products
              </h2>
              ${(() => {
                const addAllUrl = buildAddAllToCartUrl(products.filter(p => results.recommendedProducts.includes(p.id)));
                return addAllUrl ? `
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                    <tr>
                      <td align="center">
                        <a href="${addAllUrl}" style="display: inline-block; background: ${secondaryColor}; color: #ffffff; text-decoration: none; padding: 18px 36px; border-radius: 10px; font-weight: bold; font-size: 18px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; min-width: 240px; text-align: center;">
                          Add All to Cart →
                        </a>
                      </td>
                    </tr>
                  </table>
                ` : '';
              })()}
              <table width="100%" cellpadding="0" cellspacing="0">
                ${productCards}
              </table>
            </td>
          </tr>
          
          <!-- Upsell Message -->
          ${results.upsellMessage ? `
            <tr>
              <td style="padding: 0 20px 28px 20px;">
                <div style="background: linear-gradient(135deg, ${primaryColor}10 0%, ${secondaryColor}10 100%); border-left: 4px solid ${primaryColor}; border-radius: 10px; padding: 20px;">
                  <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                    ${results.upsellMessage}
                  </p>
                </div>
              </td>
            </tr>
          ` : ''}
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f8f8f8; padding: 30px 20px; text-align: center; border-top: 1px solid #eeeeee;">
              <p style="color: #999999; font-size: 15px; margin: 0 0 8px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                Thank you for taking our quiz, ${name}!
              </p>
              <p style="color: #999999; font-size: 12px; margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                © ${new Date().getFullYear()} Curlit. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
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

    const body: RequestBody = await req.json();
    const { email, name, results, source } = body;

    if (!email || !name || !results) {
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

    // Fetch products from Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: productsData, error: productsError } = await supabase
      .from('products')
      .select('id, name, price, currency, description, image_url, variant_id')
      .in('id', results.recommendedProducts);

    if (productsError || !productsData) {
      console.error('Error fetching products:', productsError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch products' }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      );
    }

    // Fetch product URLs if source is provided
    const productUrls: { [productId: string]: string } = {};
    if (source) {
      const { data: urlsData } = await supabase
        .from('product_urls')
        .select('product_id, url')
        .eq('source', source)
        .in('product_id', results.recommendedProducts);

      if (urlsData) {
        urlsData.forEach((item) => {
          productUrls[item.product_id] = item.url;
        });
      }
    }

    // Generate email HTML
    const emailHtml = generateEmailTemplate(name, results, productsData as Product[], productUrls);

    // Send email via Resend
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      console.error('RESEND_API_KEY not set');
      return new Response(
        JSON.stringify({ error: 'Email service not configured' }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      );
    }

    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Curlit <curlit_test@heathconnect.net>',
        to: [email],
        subject: 'Your Personalized Hair Care Results | Curlit',
        html: emailHtml,
      }),
    });

    if (!resendResponse.ok) {
      const errorText = await resendResponse.text();
      console.error('Resend API error:', errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to send email', details: errorText }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      );
    }

    const resendData = await resendResponse.json();

    return new Response(
      JSON.stringify({ success: true, messageId: resendData.id }),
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

