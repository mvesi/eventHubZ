/**
 * One-time importer: pulls Show Flow rows from a Google Sheet and upserts them
 * into Supabase via the `upsert_schedule_item_with_assignees` RPC.
 *
 * Sheet columns (header row, case-insensitive match):
 *   Date | Start Time | End Time | Location | Planner Notes | Completed |
 *   Team Notes | Assigned Team Member(s)
 *
 * "Assigned Team Member(s)" may be a comma-separated list of emails. The importer
 * matches them to profiles by email; unmatched emails are skipped with a warning.
 *
 * Usage:
 *   1. Fill in .env (see .env.example).
 *   2. Share the Google Sheet with the service-account email (Viewer).
 *   3. npm run import:sheets
 */
import "dotenv/config";
import { google } from "googleapis";
import { createClient } from "@supabase/supabase-js";

const SHEET_ID = process.env.GOOGLE_SHEET_ID;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SA_PATH = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_PATH;
const SA_JSON = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;

if (!SHEET_ID) throw new Error("Missing GOOGLE_SHEET_ID in .env");
if (!SUPABASE_URL || !SERVICE_ROLE)
  throw new Error("Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env");

// ── Auth the Sheets client ───────────────────────────────────────────────────
function loadServiceAccountCreds() {
  if (SA_PATH) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require(require("path").resolve(SA_PATH));
  }
  if (SA_JSON) return JSON.parse(SA_JSON);
  throw new Error(
    "Provide GOOGLE_SERVICE_ACCOUNT_JSON_PATH or GOOGLE_SERVICE_ACCOUNT_JSON in .env",
  );
}

const auth = new google.auth.JWT({
  email: loadServiceAccountCreds().client_email,
  key: loadServiceAccountCreds().private_key,
  scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
});
const sheets = google.sheets({ version: "v4", auth });

// ── Supabase admin client (service role bypasses RLS) ────────────────────────
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { persistSession: false },
});

interface Row {
  [key: string]: string;
}

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
}

/** Parse a date or time string flexibly into the formats Postgres expects. */
function parseDate(raw: string): string | null {
  if (!raw) return null;
  const d = new Date(raw);
  if (isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseTime(raw: string): string | null {
  if (!raw) return null;
  const d = new Date(`1970-01-01 ${raw}`);
  if (isNaN(d.getTime())) return null;
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}:00`;
}

async function main() {
  console.log(`→ Reading sheet ${SHEET_ID}`);
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: "A1:Z2000",
  });
  const rows = res.data.values ?? [];
  if (rows.length < 2) {
    console.log("Sheet has no data rows.");
    return;
  }

  const headers = rows[0].map(normalizeHeader);
  const records: Row[] = rows.slice(1).map((r) => {
    const obj: Row = {};
    headers.forEach((h, i) => {
      obj[h] = (r[i] ?? "").toString().trim();
    });
    return obj;
  });

  // Build an email → profile_id map for assignee resolution.
  const { data: profiles } = await supabase.from("profiles").select("id, email");
  const emailToId = new Map((profiles ?? []).map((p) => [p.email.toLowerCase(), p.id]));

  let imported = 0;
  let skipped = 0;

  for (const row of records) {
    const date = parseDate(row.date);
    const startTime = parseTime(row.start_time);
    const endTime = parseTime(row.end_time);
    if (!date || !startTime || !endTime) {
      skipped++;
      continue;
    }

    // Resolve assignees.
    const emails = (row.assigned_team_member_s ?? "")
      .split(/[,;\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const assigneeIds = emails
      .map((e) => emailToId.get(e.toLowerCase()))
      .filter((id): id is string => Boolean(id));

    const externalKey = `sheets:${date}:${startTime}:${row.location ?? ""}`;

    const { error } = await supabase.rpc("upsert_schedule_item_with_assignees", {
      p_date: date,
      p_start_time: startTime,
      p_end_time: endTime,
      p_location: row.location || null,
      p_planner_notes: row.planner_notes || null,
      p_team_notes: row.team_notes || null,
      p_assignee_ids: assigneeIds,
      p_external_key: externalKey,
    });

    if (error) {
      console.warn(`✗ ${date} ${startTime}: ${error.message}`);
      skipped++;
    } else {
      imported++;
    }
  }

  console.log(`\nDone. Imported ${imported} rows, skipped ${skipped}.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
