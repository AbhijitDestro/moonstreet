import { Inngest} from "inngest";

export const inngest = new Inngest({
    id: 'moonstreet',
    ai: { gemini: { apiKey: process.env.GEMINI_API_KEY! }}
})