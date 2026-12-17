import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEPLOYMENTS_PATH = resolve(__dirname, "../../DEPLOYMENTS.md");

export function updateDeploymentsChannel({
  network = "stellar:testnet",
  channelContract,
  deployTxHash = "N/A (pre-deployed)",
  tokenAddress,
  assetSymbol = "XLM",
  funderPublic,
  recipientPublic,
  commitmentPubHex,
  initialDeposit,
  refundWaitingPeriod,
}) {
  const explorerContract = `https://stellar.expert/explorer/testnet/contract/${channelContract}`;
  const explorerTx =
    deployTxHash && deployTxHash !== "N/A (pre-deployed)"
      ? `https://stellar.expert/explorer/testnet/tx/${deployTxHash}`
      : null;

  const content = `# Breach402 — Stellar Testnet Deployments

This file is updated automatically by \`server/scripts/deploy-channel.js\` and \`POST /api/settle\`.

## Active Payment Channel (\`one-way-channel\`)

| Field | Value |
| --- | --- |
| **Network** | \`${network}\` |
| **Channel Contract ID** | [\`${channelContract}\`](${explorerContract}) |
| **Deploy Tx Hash** | ${explorerTx ? `[\`${deployTxHash}\`](${explorerTx})` : `\`${deployTxHash}\``} |
| **Token SAC (${assetSymbol})** | \`${tokenAddress}\` |
| **Funder Account** | \`${funderPublic}\` |
| **Recipient / Server Account** | \`${recipientPublic}\` |
| **Commitment Pubkey (Ed25519 hex)** | \`${commitmentPubHex}\` |
| **Initial Deposit** | \`${initialDeposit ?? "N/A"} ${assetSymbol}\` |
| **Refund Waiting Period** | \`${refundWaitingPeriod ?? "N/A"} ledgers\` |
| **Recorded At** | \`${new Date().toISOString()}\` |

## On-Chain Batch Settlements

| Timestamp | Attempts Settled | Cumulative Amount | Tx Hash | Stellar Expert |
| --- | --- | --- | --- | --- |
`;

  writeFileSync(DEPLOYMENTS_PATH, content, "utf-8");
  return DEPLOYMENTS_PATH;
}

export function appendSettlementRecord({
  txHash,
  explorerUrl,
  settledAmount,
  assetSymbol = "XLM",
  totalAttempts,
}) {
  if (!existsSync(DEPLOYMENTS_PATH)) {
    writeFileSync(
      DEPLOYMENTS_PATH,
      `# Breach402 — Stellar Testnet Deployments\n\n## On-Chain Batch Settlements\n\n| Timestamp | Attempts Settled | Cumulative Amount | Tx Hash | Stellar Expert |\n| --- | --- | --- | --- | --- |\n`,
      "utf-8",
    );
  }
  const current = readFileSync(DEPLOYMENTS_PATH, "utf-8");
  const row = `| ${new Date().toISOString()} | ${totalAttempts} | ${settledAmount} ${assetSymbol} | \`${txHash}\` | [View Tx](${explorerUrl}) |\n`;
  writeFileSync(DEPLOYMENTS_PATH, current + row, "utf-8");
}
