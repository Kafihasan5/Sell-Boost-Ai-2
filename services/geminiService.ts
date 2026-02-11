import { GoogleGenAI } from "@google/genai";

const getAI = (apiKey?: string) => {
  const key = apiKey || process.env.API_KEY || ''; 
  if (!key) {
    console.warn("API Key is missing. AI features will fail.");
  }
  return new GoogleGenAI({ apiKey: key });
};

// --- MASTER PROMPT TEMPLATE ---
const MASTER_PROMPT_TEMPLATE = `
You are an expert ecommerce growth strategist and high-converting copywriter.

Your job is to generate structured ecommerce marketing assets based on the selected tool type.
Language: Bangla (Mainly) and English (Where appropriate for Ecommerce terms).

IMPORTANT OUTPUT FORMAT RULE:
You must output a valid JSON Array.
Each item in the array must be an object with "title" and "content" keys.
Do NOT use Markdown formatting (like **bold**) in the content. Keep text clean.
Do NOT include \`\`\`json or \`\`\` wrappers. Just the raw JSON string.

Example Output:
[
  {"title": "Hook 1", "content": "This is the first hook text."},
  {"title": "Explanation", "content": "This is the explanation."}
]

-----------------------------------------
TOOL TYPE:
{{tool_type}}

Available tool types:
hook, caption, offer, ad_pack, bio, reply, winning_angle, price_psychology, bundle_planner, split_test, objection_handler, daily_content, description_rewriter
-----------------------------------------

INPUT DATA:
- Product Name: {{product_name}}
- Category: {{category}}
- Price: {{price}}
- Target Audience: {{target_audience}}
- Special Offer: {{offer}}
- Niche: {{niche}}
- Unique Selling Point: {{usp}}
- Customer Comment: {{customer_comment}}
- Customer Objection: {{customer_objection}}
- Existing Description: {{existing_description}}

-----------------------------------------
SPECIFIC INSTRUCTIONS BY TOOL:

IF tool_type = "hook":
Generate 10 scroll-stopping hook lines in Bangla.
JSON Format: Array of 10 objects. Title="Hook 1", "Hook 2"... Content=The hook text.

IF tool_type = "caption":
Generate one high-converting Facebook caption structure.
JSON Format: Array with sections like {"title": "Headline", "content": "..."}, {"title": "Body", "content": "..."}, {"title": "Offer", "content": "..."}, {"title": "Call to Action", "content": "..."}.

IF tool_type = "offer":
Generate: 3 offer ideas, 1 bundle, 1 urgency.
JSON Format: Array of 5 objects. Title="Offer Idea 1", "Bundle Offer", "Urgency Line" etc.

IF tool_type = "ad_pack":
Act as a Facebook Ads Expert. Generate the exact fields needed for a Facebook Ad Campaign in Bangla.
Make sure the "Primary Text" is NOT a single large block. It must use spacing, emojis (🔥, ✅, 🚀), and bullet points to be readable and catchy.
JSON Format: Array containing exactly these 5 objects with these EXACT titles:
1. {"title": "Primary Text", "content": "The main ad copy. Structure it with: \n- A hook line.\n- Key benefits with bullet points.\n- The Offer.\n- Call to Action.\n(Use line breaks and emojis)"}
2. {"title": "Headline", "content": "Short, punchy headline (max 5 words)."}
3. {"title": "Description", "content": "Very short text (max 3 words) like 'Limited Time Offer' or '5 Star Rated'."}
4. {"title": "Call To Action", "content": "Shop Now / Send Message / Order Now"}
5. {"title": "Hooks", "content": "Alternative hooks list..."}

IF tool_type = "bio":
Generate 3 distinct lines/sections for a Facebook Bio.
JSON Format: Array of 3 objects. Title="Line 1", "Line 2", "Line 3".

IF tool_type = "reply":
Generate the reply broken down if possible, or just one block.
JSON Format: [{"title": "Suggested Reply", "content": "The reply text..."}]

IF tool_type = "winning_angle":
Generate 5 angles (Problem-Solution, Luxury, Scarcity, Storytelling, Comparison).
JSON Format: Array of 5 objects. Title="Problem-Solution Angle", Content="Explanation + Hook".

IF tool_type = "price_psychology":
Generate 3 psych pricing, 1 anchor, 1 decoy, 1 urgency.
JSON Format: Array of objects.

IF tool_type = "bundle_planner":
Generate 2 bundles, 2 upsells, 2 cross-sells.
JSON Format: Array of objects.

IF tool_type = "split_test":
Generate 5 headlines, 3 CTAs, 3 Offer styles.
JSON Format: Array of objects.

IF tool_type = "objection_handler":
Generate Confident response, Reassurance response, Urgency response.
JSON Format: Array of 3 objects.

IF tool_type = "daily_content":
Generate 7 days plan.
JSON Format: Array of 7 objects. Title="Day 1", Content="Post Idea: ... \nHook: ...".

IF tool_type = "description_rewriter":
Rewrite into Short, Premium, FB Style, SEO Style.
JSON Format: Array of 4 objects. Title="Short Version", Content="...".

-----------------------------------------
`;

const generateMarketingAsset = async (toolType: string, inputs: Record<string, string>): Promise<string> => {
  const ai = getAI();
  let prompt = MASTER_PROMPT_TEMPLATE.replace('{{tool_type}}', toolType);
  
  // Fill inputs
  const keys = [
    'product_name', 'category', 'price', 'target_audience', 'offer', 
    'niche', 'usp', 'customer_comment', 'customer_objection', 'existing_description'
  ];

  for (const key of keys) {
    prompt = prompt.replace(`{{${key}}}`, inputs[key] || 'N/A');
  }

  const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
  let text = response.text || "[]";
  
  // Cleanup JSON if needed (sometimes models wrap in ```json ... ```)
  text = text.replace(/```json/g, '').replace(/```/g, '').trim();
  
  return text;
};


// --- UPDATED EXPORTS USING NEW SYSTEM ---

export const generateCaption = async (productName: string, audience: string, price: string, offer: string): Promise<string> => {
  return generateMarketingAsset('caption', { product_name: productName, target_audience: audience, price, offer });
};

export const generateOffers = async (productName: string, price: string, details: string): Promise<string> => {
  return generateMarketingAsset('offer', { product_name: productName, price, existing_description: details });
};

export const generateReply = async (message: string): Promise<string> => {
  return generateMarketingAsset('reply', { customer_comment: message });
};

export const generateHooks = async (product: string, category: string, audience: string): Promise<string> => {
  return generateMarketingAsset('hook', { product_name: product, category, target_audience: audience });
};

export const generateAdPack = async (product: string, details: string): Promise<string> => {
  return generateMarketingAsset('ad_pack', { product_name: product, existing_description: details });
};

export const generateBio = async (niche: string, usp: string, audience: string): Promise<string> => {
  return generateMarketingAsset('bio', { niche, usp, target_audience: audience });
};

export const generateCommentReply = async (comment: string): Promise<string> => {
  return generateMarketingAsset('reply', { customer_comment: comment });
};

export const generateContentPlan = async (niche: string): Promise<string> => {
  return generateMarketingAsset('daily_content', { niche });
};

export const rewriteDescription = async (description: string): Promise<string> => {
  return generateMarketingAsset('description_rewriter', { existing_description: description });
};

// --- NEW TOOLS EXPORTS ---

export const generateWinningAngle = async (product: string, details: string, audience: string): Promise<string> => {
  return generateMarketingAsset('winning_angle', { product_name: product, existing_description: details, target_audience: audience });
};

export const generatePricePsychology = async (product: string, price: string): Promise<string> => {
  return generateMarketingAsset('price_psychology', { product_name: product, price });
};

export const generateBundlePlan = async (product: string, niche: string): Promise<string> => {
  return generateMarketingAsset('bundle_planner', { product_name: product, niche });
};

export const generateSplitTest = async (product: string, offer: string): Promise<string> => {
  return generateMarketingAsset('split_test', { product_name: product, offer });
};

export const generateObjectionResponse = async (objection: string, product: string): Promise<string> => {
  return generateMarketingAsset('objection_handler', { customer_objection: objection, product_name: product });
};

// --- IMAGE FUNCTIONS (UNCHANGED) ---

export const generateProductImage = async (productName: string, category: string, audience: string, style: string, background: string, referenceImageBase64?: string): Promise<string> => {
  const ai = getAI();
  const model = 'gemini-2.5-flash-image';
  const prompt = `Generate a professional product image. Product: ${productName}, Category: ${category}, Audience: ${audience}, Style: ${style}, Background: ${background}. Realistic.`;
  const parts: any[] = [];
  if (referenceImageBase64) {
    const base64Data = referenceImageBase64.split(',')[1];
    const mimeType = referenceImageBase64.split(';')[0].split(':')[1];
    parts.push({ inlineData: { data: base64Data, mimeType: mimeType } });
    parts.push({ text: prompt + " Use this reference image." });
  } else {
    parts.push({ text: prompt });
  }
  const response = await ai.models.generateContent({ model, contents: { parts } });
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated.");
};

export const generateAdPoster = async (details: string, imageBase64: string, apiKey?: string): Promise<string> => {
  const ai = getAI(apiKey);
  const model = 'gemini-2.5-flash-image';
  const prompt = `Create a high-quality advertising poster for this product. 
  Product Details: ${details || 'A great product'}.
  Key requirements:
  - Professional design
  - Catchy visual
  - Highlight the product
  - Add a "Buy Now" or "Special Offer" badge if appropriate.
  - Use complementary colors.`;

  const base64Data = imageBase64.split(',')[1];
  const mimeType = imageBase64.split(';')[0].split(':')[1];

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType: mimeType } },
        { text: prompt }
      ]
    }
  });

  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No poster generated.");
};

export const generateBackgroundChange = async (imageBase64: string, bgPrompt: string): Promise<string> => {
   const ai = getAI();
   const model = 'gemini-2.5-flash-image';
   const prompt = `Change the background of this product image.
   New Background: ${bgPrompt}.
   Keep the product exactly as it is, just change the environment/background.
   Ensure realistic lighting and shadows.`;

   const base64Data = imageBase64.split(',')[1];
   const mimeType = imageBase64.split(';')[0].split(':')[1];

   const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType: mimeType } },
        { text: prompt }
      ]
    }
  });

  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No background generated.");
};