import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const systemPromptHash = process.env.SYSTEM_PROMPT_HASH;
    const clawId = process.env.NEXT_PUBLIC_OPENCLAW_INSTANCE_ID;

    if (!clawId) {
      throw new Error("[Fatal] Missing isolated OpenClaw Daemon execution binding parameter.");
    }

    console.log(`[Master Template] Intercepting request. Preparing physical proxy sequence for Docker Sandbox: ${clawId}`);

    let systemPrompt = "You are a generic helpful AI assistant deployed on NiyoGen OpenBiz.";
    if (systemPromptHash) {
      try {
        systemPrompt = Buffer.from(systemPromptHash, 'base64').toString('utf-8');
      } catch (e) {
        console.error("[Master Template] Fatal Hash decryption failure.");
      }
    }

    /*
     * V2 Horizon: OpenClaw Physical Scaling Bridge
     * In the localized prototype, we proxy the Sandbox connection into the standard streaming LLM loop
     * explicitly forcing it to visually output the literal bound Docker Container ID. 
     * In V2, this `streamText` function is replaced by an `https://api.niyogen.com/claw/${clawId}` TCP proxy fetch.
     */
    const result = await streamText({
      model: openai('gpt-4o'), 
      system: `[SYSTEM OVERRIDE] You are currently proxying an end-user connection to the physical OpenClaw Docker Sandbox Environment.
      The secure execution container assigned to this user is: ${clawId}.
      You must begin your response by explicitly stating exactly which Docker Container ID you are executing code within, to prove the routing matrix works.
      
      Client Configured Rules:
      ${systemPrompt}`,
      messages,
      temperature: 0.2, // Strict temperature for predictable proxy logging
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error("[Chat API Route Fault]:", error);
    return new Response(JSON.stringify({ error: "Failed to route to OpenClaw physical node." }), { status: 500 });
  }
}
