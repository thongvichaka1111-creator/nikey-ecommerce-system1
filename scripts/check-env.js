// Pre-flight check for `npm run dev` / `npm run build`.
// Stops early with a clear message (Khmer + English) when .env is missing
// or still holds the YOUR_PASSWORD placeholder — instead of letting Prisma
// fail later with a cryptic P1000 "Authentication failed" error.
// This file never prints the password itself.
const fs = require("fs");
const path = require("path");

const envPath = path.join(__dirname, "..", ".env");
const fail = (km, en) => {
  console.error("\n========================================");
  console.error("  .env មានបញ្ហា / .env problem");
  console.error("========================================");
  console.error("  " + km);
  console.error("  " + en);
  console.error("========================================\n");
  process.exit(1);
};

if (!fs.existsSync(envPath)) {
  fail(
    "រកមិនឃើញឯកសារ .env ក្នុង folder គម្រោងនេះទេ។ សូមចម្លង .env.example ទៅជា .env រួចដាក់ពាក្យសម្ងាត់ PostgreSQL ពិតប្រាកដរបស់អ្នក។",
    "No .env file in this project folder. Copy .env.example to .env and put your real PostgreSQL password in it."
  );
}

const env = fs.readFileSync(envPath, "utf8");
const match = env.match(/^\s*DATABASE_URL\s*=\s*"?([^"\r\n]*)"?/m);
const url = match ? match[1].trim() : "";
if (!url) {
  fail(
    "DATABASE_URL ក្នុង .env ទទេ។ សូមដាក់តំណភ្ជាប់ database របស់អ្នក៖ postgresql://postgres:<ពាក្យសម្ងាត់របស់អ្នក>@localhost:5432/nikey?schema=public",
    "DATABASE_URL in .env is empty. Set it to: postgresql://postgres:<your-password>@localhost:5432/nikey?schema=public"
  );
}
if (/YOUR_PASSWORD/i.test(url) || /ពាក្យសម្ងាត់ពិតរបស់អ្នក/.test(url)) {
  fail(
    "DATABASE_URL ក្នុង .env នៅតែមានពាក្យ YOUR_PASSWORD (ឬអត្ថបទឧទាហរណ៍ជាភាសាខ្មែរ)។ នោះមិនមែនជាពាក្យសម្ងាត់ពិតទេ។ សូមជំនួសវាដោយពាក្យសម្ងាត់ពិតប្រាកដដែលអ្នកបានដាក់ពេលដំឡើង PostgreSQL (ពាក្យសម្ងាត់ដដែលដែលអ្នកប្រើចូល psql បាន) រួច Save ហើយដំណើរការ npm run dev ម្តងទៀត។ កុំផ្ញើពាក្យសម្ងាត់ទៅអ្នកណាទេ។",
    "DATABASE_URL in .env still contains the placeholder YOUR_PASSWORD. That is not a real password. Replace it with the real password you set when installing PostgreSQL (the same one you use to log in to psql), save .env, then run npm run dev again. Never send your password to anyone."
  );
}
if (!/^postgresql:\/\//.test(url)) {
  fail(
    "DATABASE_URL ក្នុង .env មិនមែនជាទម្រង់ PostgreSQL ទេ។ វាត្រូវចាប់ផ្តើមដោយ postgresql://postgres:<ពាក្យសម្ងាត់>@localhost:5432/nikey?schema=public",
    "DATABASE_URL in .env is not a PostgreSQL URL. It must start with postgresql://postgres:<password>@localhost:5432/nikey?schema=public"
  );
}
console.log("✓ .env OK — DATABASE_URL is set (password hidden).");
