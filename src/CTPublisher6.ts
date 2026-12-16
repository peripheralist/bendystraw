import { and, eq } from "ponder";
import { ponder } from "ponder:registry";
import { payEvent } from "ponder:schema";
import { recordPostingAllowance } from "./util/postingAllowance";

ponder.on("CTPublisher6:ConfigurePostingCriteria", async ({ event, context }) => {
  await recordPostingAllowance(event, context);
});

// Croptop pays the project and the fee project before it emits Mint, so those pays are already
// stored: name the poster on each. ponytail: one tx with posts by several callers keeps the last.
ponder.on("CTPublisher6:Mint", async ({ event, context }) => {
  await context.db.sql
    .update(payEvent)
    .set({ poster: event.args.caller.toLowerCase() as `0x${string}` })
    .where(
      and(
        eq(payEvent.chainId, context.chain.id),
        eq(payEvent.txHash, event.transaction.hash),
        eq(payEvent.caller, event.log.address.toLowerCase() as `0x${string}`),
        eq(payEvent.version, 6)
      )
    );
});
