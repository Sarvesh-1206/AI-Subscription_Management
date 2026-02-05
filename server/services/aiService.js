import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Parse receipt text or image using Google Gemini AI
 * @param {string} input - Text description or base64 image
 * @param {boolean} isImage - Whether the input is an image
 * @returns {Promise<Object>} Parsed subscription data
 */
export const parseReceipt = async (input, isImage = false) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Extract subscription information from the following input. 
    Return ONLY a valid JSON object with these exact fields (no markdown, no code blocks):
    {
      "name": "subscription service name",
      "price": number (numeric value only),
      "billingCycle": "weekly" | "monthly" | "quarterly" | "yearly",
      "category": "category name (e.g., Streaming, Software, Fitness, etc.)"
    }
    
    If any field cannot be determined, use null for that field.
    Input: ${input}`;

    let result;
    if (isImage) {
      // For image input (base64)
      const imagePart = {
        inlineData: {
          data: input.replace(/^data:image\/\w+;base64,/, ''),
          mimeType: 'image/jpeg',
        },
      };
      result = await model.generateContent([prompt, imagePart]);
    } else {
      // For text input
      result = await model.generateContent(prompt);
    }

    const response = await result.response;
    const text = response.text();

    // Clean the response (remove markdown code blocks if present)
    let cleanedText = text.trim();
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/g, '');
    }

    const parsed = JSON.parse(cleanedText);

    // Validate and normalize the response
    return {
      name: parsed.name || null,
      price: parsed.price ? parseFloat(parsed.price) : null,
      billingCycle: ['weekly', 'monthly', 'quarterly', 'yearly'].includes(
        parsed.billingCycle?.toLowerCase()
      )
        ? parsed.billingCycle.toLowerCase()
        : 'monthly',
      category: parsed.category || 'Other',
    };
  } catch (error) {
    console.error('AI Parsing Error:', error);
    throw new Error('Failed to parse receipt. Please try again or enter manually.');
  }
};
