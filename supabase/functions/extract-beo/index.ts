// Supabase Edge Function: extract-beo
// Stubbed in v1. When you wire BEOs to the UI, swap the body of `extractBeo`
// for a real OpenAI call (signatures are already correct). The function returns
// the structured shape the UI expects so the contract is fixed now.
//
// Deploy: supabase functions deploy extract-beo
// Set:   supabase secrets set OPENAI_API_KEY=sk-...
//
// Expected request: { pdf_url: string }  (a public or signed Storage URL)
// Response: { date, start_time, end_time, location, setup_details, fn_notes, raw }

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

interface BeoExtraction {
  date: string | null; // 'YYYY-MM-DD'
  start_time: string | null; // 'HH:MM:SS'
  end_time: string | null;
  location: string | null;
  setup_details: string | null;
  fn_notes: string | null;
  raw: unknown;
}

const OPENAI_MODEL = "gpt-4o-mini";
const OPENAI_KEY = Deno.env.get("OPENAI_API_KEY");

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const { pdf_url, beo_id } = await req.json().catch(() => ({}));
  if (!pdf_url) return json({ error: "pdf_url required" }, 400);

  try {
    const extraction = await extractBeo(pdf_url);

    // If a BEO row id was passed, persist the extraction back to the table.
    if (beo_id) {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        { auth: { persistSession: false } },
      );
      await supabase
        .from("beos")
        .update({
          beo_date: extraction.date,
          start_time: extraction.start_time,
          end_time: extraction.end_time,
          location: extraction.location,
          setup_details: extraction.setup_details,
          fn_notes: extraction.fn_notes,
          raw_extraction: extraction.raw as never,
        })
        .eq("id", beo_id);
    }

    return json(extraction);
  } catch (err) {
    console.error("extract-beo failed", err);
    return json({ error: "extraction_failed" }, 500);
  }
});

/**
 * Extract structured BEO fields from a PDF.
 *
 * v1 stub: returns nulls but with the correct shape, so the UI can be built now
 * against a stable contract. To go live, replace the body with an OpenAI call
 * using `OPENAI_KEY` + the `file`/`url` helpers — the model and prompt shape are
 * sketched below.
 */
async function extractBeo(_pdfUrl: string): Promise<BeoExtraction> {
  // ── Live implementation (uncomment when OPENAI_KEY is set) ────────────────
  // if (!OPENAI_KEY) throw new Error("OPENAI_API_KEY not set");
  // const fileRes = await fetch(_pdfUrl);
  // const file = await fileRes.blob();
  // const form = new FormData();
  // form.append("file", file, "beo.pdf");
  // form.append("purpose", "userdata");
  // const upload = await fetch("https://api.openai.com/v1/files", {
  //   method: "POST",
  //   headers: { Authorization: `Bearer ${OPENAI_KEY}` },
  //   body: form,
  // }).then((r) => r.json());
  //
  // const completion = await fetch("https://api.openai.com/v1/chat/completions", {
  //   method: "POST",
  //   headers: {
  //     Authorization: `Bearer ${OPENAI_KEY}`,
  //     "Content-Type": "application/json",
  //   },
  //   body: JSON.stringify({
  //     model: OPENAI_MODEL,
  //     messages: [
  //       { role: "system", content:
  //         "Extract Banquet Event Order details as JSON: " +
  //         "{date,start_time,end_time,location,setup_details,fn_notes}." },
  //       { role: "user", content: [{ type: "file", file: { file_id: upload.id } }] },
  //     ],
  //     response_format: { type: "json_object" },
  //   }),
  // }).then((r) => r.json());
  // return mapOpenAiToBeo(completion);

  // Stub:
  return {
    date: null,
    start_time: null,
    end_time: null,
    location: null,
    setup_details: null,
    fn_notes: null,
    raw: { stub: true, model: OPENAI_MODEL, note: "Wire OPENAI_API_KEY to enable." },
  };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
