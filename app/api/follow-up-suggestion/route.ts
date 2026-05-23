import { NextResponse } from "next/server";

const GROQ_MODEL = "llama-3.3-70b-versatile";

type RequestBody = {
  clientName?: string;
  projectName?: string;
  projectStatus?: string;
  urgencyLevel?: string;
  daysSinceLastContact?: number | null;
  relationshipTone?: string;
  toneStyle?: string;
  lastContact?: string;
};

function formatContactDate(iso: string) {
  const d = new Date(iso + "T12:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "GROQ_API_KEY is not configured. Add it to .env.local and restart the dev server.",
      },
      { status: 500 },
    );
  }

  let body: RequestBody;
  try {
    body = (await request.json()) as RequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const clientName = body.clientName?.trim();
  const projectName = body.projectName?.trim();
  const projectStatus = body.projectStatus?.trim() || "active";
  const urgencyLevel = body.urgencyLevel?.trim() || "moderate";
  const relationshipTone = body.relationshipTone?.trim() || "a valued client";
  const toneStyle = body.toneStyle?.trim() || "Professional";
  const lastContact = body.lastContact?.trim();

  if (!clientName || !projectName || !lastContact) {
    return NextResponse.json(
      {
        error:
          "Client name, project name, and last contact date are required to generate a follow-up.",
      },
      { status: 400 },
    );
  }

  const lastContactFormatted = formatContactDate(lastContact);
  const daysSinceLastContact = body.daysSinceLastContact ?? null;
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const systemPrompt = `You are a skilled assistant for freelance professionals. Create concise, realistic follow-up messages suitable for email or LinkedIn DM. Keep output ready to send with no placeholders, minimal editing, and no meta commentary. Avoid robotic phrasing and do not repeat the phrase \"just checking in\". Use varied sentence structures and emotional intelligence.`;

  const userPrompt = `Create a thoughtful follow-up message for this client.

- Client name: ${clientName}
- Project: ${projectName}
- Project status: ${projectStatus}
- Urgency level: ${urgencyLevel}
- Relationship tone: ${relationshipTone}
- Days since last contact: ${daysSinceLastContact === null ? "unknown" : daysSinceLastContact}
- Preferred tone style: ${toneStyle}
- Last contact date: ${lastContactFormatted}
- Today's date: ${today}

Write a short, polished message that feels natural, mentions the project context, and offers a clear next step or helpful prompt. Keep it under 120 words unless the situation needs slightly more nuance.`;

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.76,
        max_tokens: 420,
        top_p: 0.95,
        frequency_penalty: 0.5,
        presence_penalty: 0.3,
      }),
    });

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      error?: { message?: string };
    };

    if (!res.ok) {
      const message =
        data.error?.message ?? `Groq API returned status ${res.status}`;
      return NextResponse.json({ error: message }, { status: res.status });
    }

    const suggestion = data.choices?.[0]?.message?.content?.trim();
    if (!suggestion) {
      return NextResponse.json(
        { error: "No suggestion was returned from the model." },
        { status: 502 },
      );
    }

    return NextResponse.json({ suggestion });
  } catch {
    return NextResponse.json(
      { error: "Failed to reach Groq API. Check your connection and try again." },
      { status: 502 },
    );
  }
}
