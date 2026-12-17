import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
import { Keypair, StrKey } from "@stellar/stellar-sdk";
import { XLM_SAC_TESTNET, STELLAR_TESTNET, SOROBAN_RPC_URLS } from "@stellar/mpp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ENV_PATH = resolve(__dirname, "../.env");
const ENV_EXAMPLE_PATH = resolve(__dirname, "../.env.example");

function parseEnvFile(content) {
  const map = new Map();
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    map.set(key, val);
  }
  return map;
}

function upsertEnvFile(filePath, updates) {
  let content = existsSync(filePath)
    ? readFileSync(filePath, "utf-8")
    : existsSync(ENV_EXAMPLE_PATH)
      ? readFileSync(ENV_EXAMPLE_PATH, "utf-8")
      : "";

  const lines = content.split(/\r?\n/);
  const seen = new Set();

  const nextLines = lines.map((line) => {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && Object.prototype.hasOwnProperty.call(updates, match[1])) {
      seen.add(match[1]);
      return `${match[1]}=${updates[match[1]]}`;
    }
    return line;
  });

  for (const [key, val] of Object.entries(updates)) {
    if (!seen.has(key)) {
      nextLines.push(`${key}=${val}`);
    }
  }

  writeFileSync(filePath, nextLines.join("\n").replace(/\n*$/, "\n"), "utf-8");
}

async function fundWithFriendbot(publicKey, label) {
  const url = `https://friendbot.stellar.org/?addr=${encodeURIComponent(publicKey)}`;
  const res = await fetch(url);
  if (res.ok) {
    console.log(`  [OK] Funded ${label} (${publicKey}) via Testnet Friendbot`);
    return true;
  }
  const body = await res.text();
  if (body.includes("createAccountAlreadyExist")) {
    console.log(`  [OK] ${label} (${publicKey}) is already funded on Testnet`);
    return true;
  }
  throw new Error(`Friendbot failed for ${label}: ${res.status} ${body}`);
}

async function getXlmBalance(publicKey) {
  const res = await fetch(`https://horizon-testnet.stellar.org/accounts/${publicKey}`);
  if (!res.ok) return "0";
  const data = await res.json();
  const native = data.balances?.find((b) => b.asset_type === "native");
  return native?.balance ?? "0";
}

async function main() {
  console.log("=== Breach402: Stellar Testnet Keypair & Friendbot Setup ===\n");

  const existing = existsSync(ENV_PATH)
    ? parseEnvFile(readFileSync(ENV_PATH, "utf-8"))
    : new Map();

  // 1. Funder keypair (deposits tokens into the one-way-channel contract)
  const funderKP = existing.get("FUNDER_SECRET")
    ? Keypair.fromSecret(existing.get("FUNDER_SECRET"))
    : Keypair.random();

  // 2. Recipient / Server signer keypair (receives payouts & signs close() tx)
  const recipientKP = existing.get("SIGNER_SECRET")
    ? Keypair.fromSecret(existing.get("SIGNER_SECRET"))
    : Keypair.random();

  // 3. Ed25519 commitment keypair (64-char hex seed + 64-char hex pubkey)
  let commitmentSeedHex = existing.get("COMMITMENT_SECRET");
  if (!commitmentSeedHex || !/^[0-9a-fA-F]{64}$/.test(commitmentSeedHex)) {
    commitmentSeedHex = randomBytes(32).toString("hex");
  }
  const commitmentKP = Keypair.fromRawEd25519Seed(Buffer.from(commitmentSeedHex, "hex"));
  const commitmentPubHex = Buffer.from(commitmentKP.rawPublicKey()).toString("hex");
  const commitmentPubG = StrKey.encodeEd25519PublicKey(commitmentKP.rawPublicKey());

  // 4. Shared HMAC secret for MPP challenge verification
  const mppSecretKey =
    existing.get("MPP_SECRET_KEY") || randomBytes(32).toString("hex");

  console.log("Keypairs ready:");
  console.log(`  Funder (G...):          ${funderKP.publicKey()}`);
  console.log(`  Recipient/Server (G...): ${recipientKP.publicKey()}`);
  console.log(`  Commitment Pub (hex):   ${commitmentPubHex}`);
  console.log(`  Commitment Pub (G...):  ${commitmentPubG}\n`);

  console.log("Funding Testnet accounts via Friendbot...");
  await fundWithFriendbot(funderKP.publicKey(), "Funder");
  await fundWithFriendbot(recipientKP.publicKey(), "Recipient/Server");

  const [funderBal, recipientBal] = await Promise.all([
    getXlmBalance(funderKP.publicKey()),
    getXlmBalance(recipientKP.publicKey()),
  ]);

  console.log(`\nBalances on Stellar Testnet:`);
  console.log(`  Funder:           ${funderBal} XLM`);
  console.log(`  Recipient/Server: ${recipientBal} XLM\n`);

  upsertEnvFile(ENV_PATH, {
    STELLAR_NETWORK: existing.get("STELLAR_NETWORK") || STELLAR_TESTNET,
    SOROBAN_RPC_URL:
      existing.get("SOROBAN_RPC_URL") || SOROBAN_RPC_URLS[STELLAR_TESTNET],
    CHANNEL_TOKEN: existing.get("CHANNEL_TOKEN") || XLM_SAC_TESTNET,
    CHANNEL_ASSET_SYMBOL: existing.get("CHANNEL_ASSET_SYMBOL") || "XLM",
    MPP_SECRET_KEY: mppSecretKey,
    COMMITMENT_PUBKEY: commitmentPubHex,
    COMMITMENT_SECRET: commitmentSeedHex,
    FUNDER_PUBLIC: funderKP.publicKey(),
    FUNDER_SECRET: funderKP.secret(),
    RECIPIENT_PUBLIC: recipientKP.publicKey(),
    SIGNER_SECRET: recipientKP.secret(),
  });

  console.log(`Updated ${ENV_PATH}`);
  console.log("\nNext steps:");
  console.log("  1. Set GEMINI_API_KEY in server/.env");
  console.log(
    "  2. Deploy & initialize your one-way-channel contract with `npm run deploy:channel` (see DEPLOYMENTS.md)",
  );
  console.log("  3. Start the Breach402 Arena server with `npm run dev`");
}

main().catch((err) => {
  console.error("\nSetup failed:", err);
  process.exit(1);
});
