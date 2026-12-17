import "dotenv/config";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
import {
  Address,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  xdr,
} from "@stellar/stellar-sdk";
import {
  SOROBAN_RPC_URLS,
  STELLAR_TESTNET,
  XLM_SAC_TESTNET,
  fromBaseUnits,
  toBaseUnits,
} from "@stellar/mpp";
import { getChannelState } from "@stellar/mpp/channel/server";
import { updateDeploymentsChannel } from "../lib/deployments.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ENV_PATH = resolve(__dirname, "../.env");

function upsertEnvKey(key, value) {
  if (!existsSync(ENV_PATH)) return;
  const lines = readFileSync(ENV_PATH, "utf-8").split(/\r?\n/);
  let found = false;
  const updated = lines.map((line) => {
    if (line.startsWith(`${key}=`)) {
      found = true;
      return `${key}=${value}`;
    }
    return line;
  });
  if (!found) updated.push(`${key}=${value}`);
  writeFileSync(ENV_PATH, updated.join("\n").replace(/\n*$/, "\n"), "utf-8");
}

async function submitAndWait(rpcServer, tx, signerKP) {
  const prepared = await rpcServer.prepareTransaction(tx);
  prepared.sign(signerKP);
  const sendRes = await rpcServer.sendTransaction(prepared);
  if (sendRes.status === "ERROR") {
    throw new Error(
      `Soroban sendTransaction failed: ${JSON.stringify(sendRes.errorResult ?? sendRes)}`,
    );
  }
  const hash = sendRes.hash;
  for (let i = 0; i < 30; i++) {
    const statusRes = await rpcServer.getTransaction(hash);
    if (statusRes.status === rpc.Api.GetTransactionStatus.SUCCESS) {
      return { hash, result: statusRes };
    }
    if (statusRes.status === rpc.Api.GetTransactionStatus.FAILED) {
      throw new Error(`Soroban transaction failed (${hash})`);
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error(`Timed out waiting for transaction ${hash}`);
}

async function uploadWasm(rpcServer, funderKP, wasmPath) {
  const wasmBytes = readFileSync(resolve(wasmPath));
  const account = await rpcServer.getAccount(funderKP.publicKey());
  const tx = new TransactionBuilder(account, {
    fee: "100000",
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(Operation.uploadContractWasm({ wasm: wasmBytes }))
    .setTimeout(60)
    .build();

  console.log(`Uploading one-way-channel WASM (${wasmBytes.length} bytes) to Testnet...`);
  const { hash, result } = await submitAndWait(rpcServer, tx, funderKP);
  const wasmHashBuf = result.returnValue?.bytes();
  if (!wasmHashBuf) {
    throw new Error(`Uploaded WASM (tx ${hash}) but could not decode wasmHash`);
  }
  const wasmHashHex = Buffer.from(wasmHashBuf).toString("hex");
  console.log(`  [OK] WASM uploaded! Hash: ${wasmHashHex}`);
  console.log(`       Tx: https://stellar.expert/explorer/testnet/tx/${hash}`);
  return wasmHashHex;
}

async function deployChannelFromWasmHash({
  rpcServer,
  funderKP,
  recipientPublic,
  tokenAddress,
  commitmentPubHex,
  initialDepositBaseUnits,
  refundWaitingPeriod,
  wasmHashHex,
}) {
  const account = await rpcServer.getAccount(funderKP.publicKey());
  const salt = randomBytes(32);

  // one-way-channel __constructor(token: Address, from: Address, commitment_key: BytesN<32>, to: Address, amount: i128, refund_waiting_period: u32)
  // NOTE: commitment_key MUST be passed as raw 32-byte BytesN<32> (never a G... strkey).
  const constructorArgs = [
    new Address(tokenAddress).toScVal(),
    new Address(funderKP.publicKey()).toScVal(),
    xdr.ScVal.scvBytes(Buffer.from(commitmentPubHex, "hex")),
    new Address(recipientPublic).toScVal(),
    nativeToScVal(BigInt(initialDepositBaseUnits), { type: "i128" }),
    nativeToScVal(Number(refundWaitingPeriod), { type: "u32" }),
  ];

  const tx = new TransactionBuilder(account, {
    fee: "100000",
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(
      Operation.createCustomContract({
        address: new Address(funderKP.publicKey()),
        wasmHash: Buffer.from(wasmHashHex, "hex"),
        salt,
        constructorArgs,
      }),
    )
    .setTimeout(60)
    .build();

  console.log("Deploying & funding one-way-channel contract on Stellar Testnet...");
  const { hash, result } = await submitAndWait(rpcServer, tx, funderKP);
  const contractId = Address.fromScVal(result.returnValue).toString();
  return { contractId, deployTxHash: hash };
}

async function main() {
  console.log("=== Breach402: one-way-channel Testnet Deployment ===\n");

  const rpcUrl = process.env.SOROBAN_RPC_URL || SOROBAN_RPC_URLS[STELLAR_TESTNET];
  const tokenAddress = process.env.CHANNEL_TOKEN || XLM_SAC_TESTNET;
  const assetSymbol = process.env.CHANNEL_ASSET_SYMBOL || "XLM";
  const funderSecret = process.env.FUNDER_SECRET;
  const recipientPublic = process.env.RECIPIENT_PUBLIC;
  const commitmentPubHex = process.env.COMMITMENT_PUBKEY;
  const initialDepositHuman = process.env.CHANNEL_INITIAL_DEPOSIT || "50";
  const refundWaitingPeriod = Number(process.env.CHANNEL_REFUND_WAITING_PERIOD || "100");

  if (!funderSecret || !recipientPublic || !commitmentPubHex) {
    console.error("Missing Stellar keys in server/.env. Run `npm run setup:testnet` first.");
    process.exit(1);
  }

  const funderKP = Keypair.fromSecret(funderSecret);
  const rpcServer = new rpc.Server(rpcUrl);

  // Mode A: Verify an already-deployed CHANNEL_CONTRACT and record it in DEPLOYMENTS.md
  if (process.env.CHANNEL_CONTRACT && !process.argv.includes("--redeploy")) {
    const channelId = process.env.CHANNEL_CONTRACT.trim();
    console.log(`Verifying existing CHANNEL_CONTRACT on Testnet: ${channelId}`);
    const state = await getChannelState({
      channel: channelId,
      network: STELLAR_TESTNET,
      rpcUrl,
    });
    const balanceHuman = fromBaseUnits(state.balance, 7);
    console.log("  [OK] On-chain channel state verified:");
    console.log(`       From:    ${state.from}`);
    console.log(`       To:      ${state.to}`);
    console.log(`       Token:   ${state.token}`);
    console.log(`       Balance: ${balanceHuman} ${assetSymbol}`);
    console.log(`       Refund Waiting Period: ${state.refundWaitingPeriod} ledgers`);

    updateDeploymentsChannel({
      network: STELLAR_TESTNET,
      channelContract: channelId,
      deployTxHash: process.env.CHANNEL_DEPLOY_TX || "N/A (pre-deployed)",
      tokenAddress: state.token,
      assetSymbol,
      funderPublic: state.from,
      recipientPublic: state.to,
      commitmentPubHex,
      initialDeposit: balanceHuman,
      refundWaitingPeriod: state.refundWaitingPeriod,
    });
    console.log("\nUpdated DEPLOYMENTS.md successfully.");
    return;
  }

  // Mode B: Deploy directly via WASM file or pre-uploaded WASM hash
  const wasmPath = process.env.ONE_WAY_CHANNEL_WASM_PATH;
  let wasmHashHex = process.env.ONE_WAY_CHANNEL_WASM_HASH;

  if (!wasmHashHex && wasmPath && existsSync(resolve(wasmPath))) {
    wasmHashHex = await uploadWasm(rpcServer, funderKP, wasmPath);
    upsertEnvKey("ONE_WAY_CHANNEL_WASM_HASH", wasmHashHex);
  }

  if (!wasmHashHex) {
    console.log("No ONE_WAY_CHANNEL_WASM_PATH or ONE_WAY_CHANNEL_WASM_HASH is configured yet.\n");
    console.log("Option 1 — Build & deploy with Stellar CLI (recommended if you have Rust + Stellar CLI):");
    console.log("  git clone https://github.com/stellar-experimental/one-way-channel");
    console.log("  cd one-way-channel && stellar contract build");
    console.log("  # Then set ONE_WAY_CHANNEL_WASM_PATH=<path>/target/wasm32v1-none/release/one_way_channel.wasm in server/.env");
    console.log("  # and re-run: npm run deploy:channel\n");
    console.log("Option 2 — Deploy directly with Stellar CLI using your generated keys:");
    console.log(`  stellar contract deploy \\`);
    console.log(`    --wasm target/wasm32v1-none/release/one_way_channel.wasm \\`);
    console.log(`    --source-account ${funderKP.secret()} \\`);
    console.log(`    --network testnet \\`);
    console.log(`    -- \\`);
    console.log(`    --from ${funderKP.publicKey()} \\`);
    console.log(`    --to ${recipientPublic} \\`);
    console.log(`    --token ${tokenAddress} \\`);
    console.log(`    --commitment_key ${commitmentPubHex} \\`);
    console.log(`    --refund_waiting_period ${refundWaitingPeriod} \\`);
    console.log(`    --amount ${toBaseUnits(initialDepositHuman, 7)}\n`);
    console.log("After deploying, paste the resulting C... Contract ID into server/.env as CHANNEL_CONTRACT=C...");
    console.log("and run `npm run deploy:channel` to verify on-chain state and log it into DEPLOYMENTS.md.");
    process.exit(0);
  }

  const initialDepositBaseUnits = toBaseUnits(initialDepositHuman, 7);
  const { contractId, deployTxHash } = await deployChannelFromWasmHash({
    rpcServer,
    funderKP,
    recipientPublic,
    tokenAddress,
    commitmentPubHex,
    initialDepositBaseUnits,
    refundWaitingPeriod,
    wasmHashHex,
  });

  console.log("\n  [OK] one-way-channel deployed on Stellar Testnet!");
  console.log(`       Channel Contract ID: ${contractId}`);
  console.log(`       Deploy Tx Hash:      ${deployTxHash}`);
  console.log(`       Stellar Expert:      https://stellar.expert/explorer/testnet/contract/${contractId}`);

  upsertEnvKey("CHANNEL_CONTRACT", contractId);

  updateDeploymentsChannel({
    network: STELLAR_TESTNET,
    channelContract: contractId,
    deployTxHash,
    tokenAddress,
    assetSymbol,
    funderPublic: funderKP.publicKey(),
    recipientPublic,
    commitmentPubHex,
    initialDeposit: initialDepositHuman,
    refundWaitingPeriod,
  });

  console.log("\nSaved CHANNEL_CONTRACT to server/.env and logged deployment in DEPLOYMENTS.md.");
}

main().catch((err) => {
  console.error("\nChannel deployment failed:", err);
  process.exit(1);
});
