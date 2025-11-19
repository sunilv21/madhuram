'use server';

/**
 * @fileOverview A flow for generating personalized marketing notifications for users by admins.
 *
 * - generateNotification - A function that generates personalized marketing notifications.
 * - GenerateNotificationInput - The input type for the generateNotification function.
 * - GenerateNotificationOutput - The return type for the generateNotification function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateNotificationInputSchema = z.object({
  userId: z.string().describe('The ID of the user to personalize the notification for.'),
  userName: z.string().describe('The name of the user.'),
  knownLodgingOffer: z.string().describe('A known offer related to lodging that we could send them.'),
  knownDiningOffer: z.string().describe('A known offer related to dining that we could send them.'),
  priorStay: z.boolean().describe('Whether the user has stayed at the hotel before'),
  daysSinceLastStay: z.number().optional().describe('Number of days since the last stay, if applicable.  Undefined if they have never stayed before.'),
});
export type GenerateNotificationInput = z.infer<typeof GenerateNotificationInputSchema>;

const GenerateNotificationOutputSchema = z.object({
  notificationTitle: z.string().describe('The title of the notification.'),
  notificationBody: z.string().describe('The body of the notification, personalized to the user.'),
});
export type GenerateNotificationOutput = z.infer<typeof GenerateNotificationOutputSchema>;

export async function generateNotification(input: GenerateNotificationInput): Promise<GenerateNotificationOutput> {
  return generateNotificationFlow(input);
}

const generateNotificationPrompt = ai.definePrompt({
  name: 'generateNotificationPrompt',
  input: {schema: GenerateNotificationInputSchema},
  output: {schema: GenerateNotificationOutputSchema},
  prompt: `You are an AI assistant that helps hotel administrators generate marketing notifications for users.

You will be provided with user information, including their prior stay history and known offers.
Use this information to create a personalized notification to entice the user to make another reservation.

User ID: {{{userId}}}
User Name: {{{userName}}}
Prior Stay: {{#if priorStay}}Yes, {{{daysSinceLastStay}}} days ago{{else}}No{{/if}}
Lodging Offer: {{{knownLodgingOffer}}}
Dining Offer: {{{knownDiningOffer}}}

Compose a notification title and body that is engaging and likely to encourage the user to book a room or make a dining reservation. Be concise.

Output the notification title and body in the requested JSON format, using all available data.
Do not mention that you used Handlebars templates, or data fields that were provided.
`,
});

const generateNotificationFlow = ai.defineFlow(
  {
    name: 'generateNotificationFlow',
    inputSchema: GenerateNotificationInputSchema,
    outputSchema: GenerateNotificationOutputSchema,
  },
  async input => {
    const {output} = await generateNotificationPrompt(input);
    return output!;
  }
);
