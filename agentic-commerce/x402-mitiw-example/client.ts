import { wrapFetchWithPayment } from "@x402/fetch";
import { privateKeyToAccount } from "viem/accounts";

// Agent's autonomous spending wallet
const agentAccount = privateKeyToAccount(process.env.AGENT_PRIVATE_KEY as `0x${string}`);
const fetchWithPay = wrapFetchWithPayment(fetch, agentAccount);

async function buyMitiW() {
  const response = await fetchWithPay("https://api.yourdomain.com/api/v1/mitiw/purchase", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      recipientAddress: agentAccount.address,
      retireImmediately: false,
    }),
  });

  const receipt = await response.json();
  console.log("MitiW Purchased:", receipt);
}

buyMitiW();
