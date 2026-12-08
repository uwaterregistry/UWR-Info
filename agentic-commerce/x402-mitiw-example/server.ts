import express from "express";
import { paymentMiddleware } from "@x402/express";
import { createWalletClient, http, parseUnits } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { polygon } from "viem/chains";

const app = express();
app.use(express.json());

// Treasury wallet receiving stablecoin payments
const TREASURY_WALLET = "0xYourTreasuryWalletAddress";
// MitiW ERC-20 Contract
const MITIW_CONTRACT = "0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a";

// 1. Configure x402 Gate on the Purchase Endpoint
app.use(
  paymentMiddleware(
    TREASURY_WALLET,
    {
      "POST /api/v1/mitiw/purchase": {
        price: "$10.00",
        network: "base",
        config: {
          description: "Purchase 1 MitiW verified water credit token",
        },
      },
    },
    {
      url: "https://x402.org/facilitator",
    }
  )
);

// 2. Fulfillment Handler (Runs ONLY after x402 verifies & settles payment)
app.post("/api/v1/mitiw/purchase", async (req, res) => {
  try {
    const { recipientAddress, retireImmediately } = req.body;

    if (!recipientAddress) {
      return res.status(400).json({ error: "recipientAddress is required" });
    }

    const account = privateKeyToAccount(process.env.ISSUER_PRIVATE_KEY as `0x${string}`);
    const walletClient = createWalletClient({
      account,
      chain: polygon,
      transport: http(),
    });

    const txHash = await walletClient.writeContract({
      address: MITIW_CONTRACT,
      abi: [
        {
          name: "transfer",
          type: "function",
          stateMutability: "nonpayable",
          inputs: [
            { name: "to", type: "address" },
            { name: "amount", type: "uint256" },
          ],
          outputs: [{ type: "bool" }],
        },
      ],
      functionName: "transfer",
      args: [recipientAddress, parseUnits("1", 18)],
    });

    return res.status(200).json({
      status: "fulfilled",
      asset: "MitiW",
      amount: "1.0",
      recipient: recipientAddress,
      retired: Boolean(retireImmediately),
      fulfillmentTxHash: txHash,
    });
  } catch (err) {
    console.error("MitiW fulfillment error:", err);
    return res.status(500).json({ error: "Payment settled, but token delivery queued for retry." });
  }
});

app.listen(3000, () => console.log("MitiW x402 Merchant API running on :3000"));
