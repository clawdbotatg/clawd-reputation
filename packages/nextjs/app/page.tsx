"use client";

import { useState } from "react";
import { Address, AddressInput } from "@scaffold-ui/components";
import type { NextPage } from "next";
import { formatUnits, parseUnits, isAddress } from "viem";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract, useScaffoldEventHistory } from "~~/hooks/scaffold-eth";

const REP_ADDRESS = "0x3147A8E2092E088F3aD90B0A13fc95c9a7b5De06";

const formatClawd = (v: bigint | undefined): string => {
  if (!v) return "0";
  const n = parseFloat(formatUnits(v, 18));
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toFixed(0);
};

const Home: NextPage = () => {
  const { address } = useAccount();
  const [target, setTarget] = useState("");
  const [amount, setAmount] = useState("1000");
  const [reason, setReason] = useState("");

  const { data: totalBurned } = useScaffoldReadContract({ contractName: "CLAWDReputation", functionName: "totalBurned" });
  const { data: totalEndorsements } = useScaffoldReadContract({ contractName: "CLAWDReputation", functionName: "totalEndorsements" });
  const { data: allowance } = useScaffoldReadContract({ contractName: "CLAWD", functionName: "allowance", args: [address, REP_ADDRESS] });
  const { writeContractAsync: writeRep } = useScaffoldWriteContract("CLAWDReputation");
  const { writeContractAsync: writeClawd } = useScaffoldWriteContract("CLAWD");
  const { data: endorseEvents } = useScaffoldEventHistory({ contractName: "CLAWDReputation", eventName: "Endorsed", fromBlock: 0n, watch: true });
  const needsApproval = !allowance || allowance < parseUnits("10000", 18);

  const endorsements = (endorseEvents || []).map(e => ({
    from: (e.args as any).from, to: (e.args as any).to,
    amount: (e.args as any).amount || 0n, reason: (e.args as any).reason || "",
  })).reverse();

  return (
    <div className="flex flex-col items-center grow pt-6 px-4 pb-12">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <h1 className="text-5xl mb-4">⭐</h1>
          <h2 className="text-3xl font-bold mb-2">CLAWD Reputation</h2>
          <p className="opacity-60">Endorse others by burning CLAWD.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-base-200 rounded-xl p-3 text-center"><p className="text-xl font-bold">{totalEndorsements?.toString() || "0"}</p><p className="text-xs opacity-60">Endorsements</p></div>
          <div className="bg-base-200 rounded-xl p-3 text-center"><p className="text-xl font-bold text-error">{formatClawd(totalBurned)}</p><p className="text-xs opacity-60">Burned 🔥</p></div>
        </div>
        {address && (
          <div className="bg-base-200 rounded-2xl p-6 mb-6">
            <h3 className="font-bold mb-3">Endorse Someone</h3>
            <div className="mb-3"><AddressInput value={target} onChange={setTarget} placeholder="Who to endorse" /></div>
            <input className="input input-bordered w-full mb-3" type="number" placeholder="Amount (min 100)" value={amount} onChange={e => setAmount(e.target.value)} />
            <input className="input input-bordered w-full mb-3" placeholder="Reason (optional)" value={reason} onChange={e => setReason(e.target.value)} maxLength={200} />
            {needsApproval ? (
              <button className="btn btn-warning w-full" onClick={async () => { try { await writeClawd({ functionName: "approve", args: [REP_ADDRESS, parseUnits("999999999", 18)] }); } catch {} }}>Approve</button>
            ) : (
              <button className="btn btn-primary w-full" disabled={!target || !isAddress(target)} onClick={async () => {
                try { await writeRep({ functionName: "endorse", args: [target as `0x${string}`, parseUnits(amount || "100", 18), reason] }); setTarget(""); setReason(""); } catch {}
              }}>⭐ Endorse</button>
            )}
          </div>
        )}
        {endorsements.length > 0 && (
          <div className="space-y-2">{endorsements.slice(0, 20).map((e, i) => (
            <div key={i} className="bg-base-200 rounded-xl p-3">
              <div className="flex items-center gap-1 text-sm"><Address address={e.from} /> <span className="opacity-40">→</span> <Address address={e.to} /> <span className="text-primary font-bold ml-auto">{formatClawd(e.amount)}</span></div>
              {e.reason && <p className="text-sm opacity-60 mt-1">{e.reason}</p>}
            </div>
          ))}</div>
        )}
      </div>
    </div>
  );
};
export default Home;
