import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { createClient } from "@supabase/supabase-js";

function loadEnvFiles() {
  for (const file of [".env", ".env.local"]) {
    const full = path.resolve(process.cwd(), file);
    if (!fs.existsSync(full)) continue;
    const raw = fs.readFileSync(full, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+)\s*$/);
      if (!match) continue;
      const key = match[1];
      const val = match[2].trim().replace(/^['"]|['"]$/g, "");
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

loadEnvFiles();

// Usage:
// node scripts/create-admin.mjs "Admin Name" "admin@ece-rnc.nitr.ac.in" "StrongPasscode"
const [name, email, password] = process.argv.slice(2);

if (!name || !email || !password) {
  console.error(
    'Usage: node scripts/create-admin.mjs "Admin Name" "admin@ece-rnc.nitr.ac.in" "StrongPasscode"',
  );
  process.exit(1);
}

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error(
    "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env or .env.local.",
  );
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data, error } = await supabase
  .from("editorial_users")
  .upsert(
    {
      name,
      email: email.toLowerCase(),
      affiliation: "ECE-RNC Admin (DB Assigned)",
      password_hash: hash,
      password_salt: "bcrypt",
      role: "admin",
      approval_status: "approved",
      is_active: true,
    },
    { onConflict: "email" },
  )
  .select("id, email, role")
  .single();

if (error) {
  console.error("Failed to create admin user:", error.message);
  process.exit(1);
}

console.log("Created/updated database admin (bcrypt):", data);
