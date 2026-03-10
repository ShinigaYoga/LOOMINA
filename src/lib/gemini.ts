import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = import.meta.env.VITE_GOOGLE_API_KEY || ''

export const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null
export const isGeminiConfigured = () => !!apiKey

// Convert file to base64 for Gemini
export async function fileToBase64(file: File): Promise<{ data: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      const base64 = result.split(',')[1]
      resolve({ data: base64, mimeType: file.type })
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// Extract dominant colors from an image
export async function extractColorsFromImage(file: File): Promise<{
  dominantColor: string
  palette: string[]
  suggestions: string[]
  fabricType: string
}> {
  if (!genAI) {
    // Demo fallback
    return demoColorExtraction()
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
  const { data, mimeType } = await fileToBase64(file)

  const prompt = `Analyze this fabric/clothing image and respond ONLY with valid JSON (no markdown, no backticks):
{
  "dominantColor": "#hexcode of most dominant color",
  "palette": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"],
  "suggestions": ["color combination suggestion 1", "suggestion 2", "suggestion 3"],
  "fabricType": "detected fabric type or pattern description"
}

Rules:
- palette must have exactly 5 hex color codes that harmonize beautifully
- dominantColor must be the most prominent color in the fabric
- suggestions must be short, elegant styling tips (max 12 words each)
- fabricType should describe the fabric material or pattern`

  const result = await model.generateContent([
    { inlineData: { data, mimeType } },
    { text: prompt }
  ])

  const text = result.response.text().replace(/```json|```/g, '').trim()
  return JSON.parse(text)
}

// Generate outfit preview by merging clothing onto body
export async function generateOutfitPreview(
  bodyFile: File,
  clothingFile: File
): Promise<string> {
  if (!genAI) {
    // Return the body image as demo
    return URL.createObjectURL(bodyFile)
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
  const bodyData = await fileToBase64(bodyFile)
  const clothingData = await fileToBase64(clothingFile)

  const prompt = `You are a fashion AI. I'm showing you a body image and a clothing/fabric image.
Describe in detail how the outfit would look on the person, and what additional pieces would complement it.
Be specific about colors, fit, and styling. Format as an elegant fashion editorial description.`

  const result = await model.generateContent([
    { inlineData: { data: bodyData.data, mimeType: bodyData.mimeType } },
    { inlineData: { data: clothingData.data, mimeType: clothingData.mimeType } },
    { text: prompt }
  ])

  return result.response.text()
}

// Generate palette from skin tone
export async function generatePaletteForSkinTone(skinTone: string): Promise<Array<{
  id: string
  name: string
  colors: string[]
}>> {
  if (!genAI) {
    return demoSkintOnePalettes(skinTone)
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  const prompt = `Generate 6 beautiful fabric color palettes specifically flattering for someone with ${skinTone} skin tone.
Respond ONLY with valid JSON array (no markdown):
[
  {
    "name": "Palette Name",
    "colors": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"]
  }
]
Rules:
- Each palette has exactly 5 hex colors
- Names should be poetic and evocative (e.g. "Golden Hour", "Midnight Silk")
- Colors should be fashion-forward and harmonious
- Consider what flatters ${skinTone} skin tones in fashion`

  const result = await model.generateContent(prompt)
  const text = result.response.text().replace(/```json|```/g, '').trim()
  const palettes = JSON.parse(text)

  return palettes.map((p: { name: string; colors: string[] }, i: number) => ({
    id: `ai-${Date.now()}-${i}`,
    ...p,
    saved: false,
    source: 'ai',
  }))
}

// Generate palette from hex/RGB color (for bluetooth scanner)
export async function generatePaletteFromColor(hex: string): Promise<{
  palette: string[]
  suggestions: string[]
  combinations: string[]
}> {
  if (!genAI) {
    return demoPaletteFromColor(hex)
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  const prompt = `A fabric scanner detected this color: ${hex}
Generate harmonious color palette combinations for this fabric color.
Respond ONLY with valid JSON (no markdown):
{
  "palette": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"],
  "suggestions": ["styling suggestion 1", "styling suggestion 2", "styling suggestion 3"],
  "combinations": ["Outfit combination idea 1", "Idea 2", "Idea 3"]
}
- palette should include the detected color plus 4 complementary colors
- suggestions should be short elegant styling tips
- combinations should describe complete outfit ideas using this fabric`

  const result = await model.generateContent(prompt)
  const text = result.response.text().replace(/```json|```/g, '').trim()
  return JSON.parse(text)
}

// Generate AI outfit suggestions from wardrobe items
export async function generateOutfitSuggestions(
  items: Array<{ category: string; colors: string[] }>
): Promise<Array<{ name: string; description: string; items: string[] }>> {
  if (!genAI) {
    return demoOutfitSuggestions()
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  const prompt = `You are an AI stylist. Based on these wardrobe items and their colors:
${JSON.stringify(items)}

Generate 4 outfit combination suggestions.
Respond ONLY with valid JSON (no markdown):
[
  {
    "name": "Outfit name",
    "description": "Short elegant description",
    "items": ["item category + color description"]
  }
]`

  const result = await model.generateContent(prompt)
  const text = result.response.text().replace(/```json|```/g, '').trim()
  return JSON.parse(text)
}

// ---- Demo fallbacks (when API keys not configured) ----

function demoColorExtraction() {
  const palettes: Record<string, string[]> = {
    navy: ['#1a2744', '#d4c5a9', '#c9a96e', '#f5f0e8', '#8b7355'],
    sage: ['#8aab9a', '#f0e8d8', '#c8b89a', '#4a6b5c', '#e8d5b0'],
    rose: ['#d4787a', '#f8e8e0', '#c9a96e', '#8b4a4c', '#f0d4cc'],
  }
  const colors = Object.values(palettes)[Math.floor(Math.random() * 3)]
  return {
    dominantColor: colors[0],
    palette: colors,
    suggestions: ['Layer with neutral tones for a balanced look', 'Pair with earth tones for warmth', 'Complement with metallic accents'],
    fabricType: 'Cotton blend'
  }
}

function demoSkintOnePalettes(skinTone: string) {
  const base = [
    { id: 'demo-1', name: 'Golden Hour', colors: ['#c9a96e', '#f0e8d8', '#d4956a', '#8b6340', '#f5f0e8'] },
    { id: 'demo-2', name: 'Midnight Silk', colors: ['#1a2744', '#c9a96e', '#d4c5a9', '#8b7355', '#f5f0e8'] },
    { id: 'demo-3', name: 'Rose Dusk', colors: ['#d4787a', '#f8e8e0', '#c9a96e', '#8b4a4c', '#f0d4cc'] },
    { id: 'demo-4', name: 'Forest Linen', colors: ['#4a6b5c', '#8aab9a', '#f0e8d8', '#c8b89a', '#2a3d32'] },
    { id: 'demo-5', name: 'Ivory & Spice', colors: ['#f5f0e8', '#d4956a', '#8b6340', '#c9a96e', '#4a3020'] },
    { id: 'demo-6', name: 'Lavender Mist', colors: ['#9b8ec4', '#e8e4f5', '#c9a96e', '#6b5c8e', '#f0e8d8'] },
  ]
  return base.map(p => ({ ...p, saved: false, source: 'ai' as const }))
}

function demoPaletteFromColor(hex: string) {
  return {
    palette: [hex, '#f0e8d8', '#c9a96e', '#8b7355', '#1a2744'],
    suggestions: ['Pair with neutral linens', 'Add gold accessories', 'Layer with earth tones'],
    combinations: ['Elegant evening look with cream silk', 'Casual day outfit with beige trousers', 'Bold statement with contrasting accessories']
  }
}

function demoOutfitSuggestions() {
  return [
    { name: 'Golden Afternoon', description: 'A warm, sophisticated daytime look', items: ['Cream silk blouse', 'Camel wide-leg trousers', 'Gold accessories'] },
    { name: 'Evening Elegance', description: 'Refined evening ensemble', items: ['Navy blazer', 'Ivory dress shirt', 'Dark trousers'] },
    { name: 'Weekend Luxe', description: 'Effortlessly stylish casual look', items: ['Sage linen top', 'White wide-leg pants', 'Nude accessories'] },
    { name: 'Power Hour', description: 'Confident professional styling', items: ['Charcoal structured jacket', 'White blouse', 'Tailored skirt'] },
  ]
}
