
'use server';

/**
 * @fileOverview An AI flow to verify the legitimacy of a user-submitted issue report.
 *
 * - verifyReport - A function that analyzes a report's details and image to provide a verdict.
 */

import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'zod';
import type {VerifyReportInput, VerifyReportOutput} from '@/lib/types';

// CONSOLIDATED: AI initialization is moved here to prevent client-side bundling issues.
const ai = genkit({
  plugins: [googleAI({apiKey: process.env.GEMINI_API_KEY})],
});


const VerifyReportInputSchema = z.object({
  title: z.string().describe('The title of the issue report.'),
  description: z.string().describe('The detailed description of the issue.'),
  imageUrl: z
    .string().url()
    .describe(
      "A public URL of a photo of the issue."
    ),
});

const VerifyReportOutputSchema = z.object({
  verdict: z
    .enum(['Legitimate', 'Likely Spam', 'Uncertain'])
    .describe('The verdict on whether the report is legitimate or not.'),
  reason: z
    .string()
    .describe('A brief explanation for the verdict.'),
});

export async function verifyReport(input: VerifyReportInput): Promise<VerifyReportOutput> {
  return verifyReportFlow(input);
}

const verifyPrompt = ai.definePrompt({
    name: 'verifyReportPrompt',
    model: 'googleai/gemini-1.5-flash-latest',
    input: { schema: z.object({ 
        title: z.string(), 
        description: z.string(), 
        imageDataUri: z.string().describe("A photo of the issue as a data URI.")
    }) },
    output: { schema: VerifyReportOutputSchema },
    prompt: `You are an expert analyst for a city's public works department. Your task is to determine if a citizen's report about a municipal issue is legitimate or spam.

Analyze the provided information:
- Title: {{{title}}}
- Description: {{{description}}}
- Photo: {{media url=imageDataUri}}

Based on the text and the image, provide a verdict. A legitimate report will describe a real-world issue (like a pothole, broken streetlight, etc.) and the image will visually support the description. A spam report might have nonsensical text, an unrelated image, or a picture that is clearly not of a real-world issue.

Provide your verdict and a brief, one-sentence reason for your decision.`,
});

const verifyReportFlow = ai.defineFlow(
  {
    name: 'verifyReportFlow',
    inputSchema: VerifyReportInputSchema,
    outputSchema: VerifyReportOutputSchema,
  },
  async (input) => {
    // Fetch the image from the URL and convert it to a Data URI
    let imageDataUri = '';
    try {
        const imageResponse = await fetch(input.imageUrl);
        if (!imageResponse.ok) {
            throw new Error(`Failed to fetch image: ${imageResponse.statusText}`);
        }
        const imageBuffer = await imageResponse.arrayBuffer();
        const contentType = imageResponse.headers.get('content-type') || 'image/jpeg';
        const base64Image = Buffer.from(imageBuffer).toString('base64');
        imageDataUri = `data:${contentType};base64,${base64Image}`;
    } catch(e) {
        console.error("Error fetching or converting image:", e);
        // Return an 'Uncertain' verdict if image processing fails
        return {
            verdict: 'Uncertain',
            reason: 'Could not process the provided image URL. The URL might be invalid or inaccessible.'
        };
    }

    const {output} = await verifyPrompt({
        title: input.title,
        description: input.description,
        imageDataUri: imageDataUri
    });
    return output!;
  }
);
