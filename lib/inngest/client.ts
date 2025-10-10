import { Inngest} from "inngest";

export const inngest = new Inngest({
    id: 'moonstreet',
    ai: { gemini: { apiKey: process.env.GEMINI_API_KEY! } },
    signingKey: process.env.INNGEST_SIGNING_KEY,
    eventKey: process.env.INNGEST_EVENT_KEY
})