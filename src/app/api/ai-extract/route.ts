import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

type ContactMethod = { label: string; value: string };

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const { text, phones, currentDate } = await req.json();

    const existingDigits = (phones as ContactMethod[]).map((p) =>
      p.value.replace(/\D/g, ""),
    );

    const response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 512,
      messages: [
        {
          role: "user",
          content: `Extract information from this CRM activity note. Today's date is ${currentDate}.

Activity note:
${text}

Existing phone numbers (digits only): ${existingDigits.join(", ") || "none"}

Extract:
1. NEW phone numbers (7+ digit strings) in the note that are NOT already in the existing list (compare digits only)
2. A follow-up date if mentioned (relative like "next week", "tomorrow", "next Tuesday", or explicit dates)

Respond ONLY with valid JSON:
{
  "newPhones": ["number1", "number2"],
  "followupDate": "YYYY-MM-DD"
}

Use null for followupDate if none found. Convert relative dates to absolute dates from today (${currentDate}). Only include truly new phone numbers.`,
        },
      ],
    });

    const block = response.content[0];
    if (block.type !== "text") {
      return NextResponse.json({ newPhones: [], followupDate: null });
    }

    const match = block.text.match(/\{[\s\S]*\}/);
    if (!match) {
      return NextResponse.json({ newPhones: [], followupDate: null });
    }

    const result = JSON.parse(match[0]);
    return NextResponse.json({
      newPhones: Array.isArray(result.newPhones) ? result.newPhones : [],
      followupDate:
        result.followupDate && result.followupDate !== "null"
          ? result.followupDate
          : null,
    });
  } catch {
    return NextResponse.json({ newPhones: [], followupDate: null });
  }
}
