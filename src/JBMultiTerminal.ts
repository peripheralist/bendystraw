import { ponder } from "ponder:registry";
import {
  addToBalanceEvent,
  cashOutTokensEvent,
  participant,
  payEvent,
  processFeeEvent,
  project,
  projectPayer,
  sendPayoutsEvent,
  sendPayoutToSplitEvent,
  useAllowanceEvent,
  wallet,
} from "ponder:schema";
import { insertActivityEvent } from "./util/activityEvent";
import { getEventParams } from "./util/getEventParams";
import { getLatestPayEvent } from "./util/getLatestPayEvent";
import { onProjectStatsUpdated } from "./util/onProjectStatsUpdated";
import { setParticipantSnapshot } from "./util/participantSnapshot";
import { handleTrendingPayment } from "./util/trending";
import { usdPriceForToken, usdRate18ForToken } from "./util/usdPrice";
import { getVersion, type Version } from "./util/getVersion";
import { terminalEventToken } from "./util/terminalEventToken";
import { knownTokenSymbol, tokenSymbol as tokenSymbolOf } from "./util/tokenSymbol";
import {
  projectBalanceDelta,
  refreshProjectTokenBalance,
  updateProjectTokenBalance,
} from "./util/projectTokenBalance";
import { abandonBuybackMint, priceBuybackMint } from "./util/buybackMintAmount";
import type { Context } from "ponder:registry";

async function updateProjectPayerStats({
  context,
  version,
  projectId,
  address,
  amount,
  amountUsd,
  timestamp,
  mode,
}: {
  context: Context;
  version: Version;
  projectId: number;
  address: `0x${string}`;
  amount: bigint;
  amountUsd: bigint;
  timestamp: number;
  mode: "pay" | "addToBalance";
}) {
  await context.db
    .update(projectPayer, {
      chainId: context.chain.id,
      projectId,
      version,
      address,
    })
    .set((p) => ({
      ...(mode === "pay"
        ? {
            volume: p.volume + amount,
            volumeUsd: p.volumeUsd + amountUsd,
            paymentsCount: p.paymentsCount + 1,
          }
        : {
            balanceAdded: p.balanceAdded + amount,
            balanceAddedUsd: p.balanceAddedUsd + amountUsd,
            addToBalanceCount: p.addToBalanceCount + 1,
          }),
      totalFacilitated: p.totalFacilitated + amount,
      totalFacilitatedUsd: p.totalFacilitatedUsd + amountUsd,
      lastUsedAt: timestamp,
    }));
}

async function findProjectPayerAddress({
  context,
  version,
  projectId,
  caller,
}: {
  context: Context;
  version: Version;
  projectId: number;
  caller: `0x${string}`;
}) {
  const address = caller.toLowerCase() as `0x${string}`;
  const existingProjectPayer = await context.db.find(projectPayer, {
    chainId: context.chain.id,
    projectId,
    version,
    address,
  });

  return existingProjectPayer ? address : null;
}

ponder.on("JBMultiTerminal:AddToBalance", async ({ event, context }) => {
  try {
    const { projectId, amount, memo, metadata, returnedFees } = event.args;

    const version = getVersion(event, "jbMultiTerminal");

    const _project = await context.db.find(project, {
      chainId: context.chain.id,
      projectId: Number(projectId),
      version,
    });

    if (!_project) {
      throw new Error("Missing project");
    }

    // Pre-V6 events keep the project's last-set accounting context. A V6
    // event whose token is unknown is valued at 0, never as the project's.
    const tokenContext =
      version === 6
        ? await terminalEventToken({
            event,
            context,
            kind: "addToBalance",
            projectId,
          })
        : null;
    const priced = version === 6 ? tokenContext : _project;

    // Valued BEFORE the balance update so the USD delta accrues alongside the
    // raw one.
    const amountUsd = await usdPriceForToken({
      context,
      version,
      projectId,
      amount,
      currency: priced?.currency ?? null,
      token: priced?.token ?? null,
      decimals: priced?.decimals ?? null,
      timestamp: event.block.timestamp,
    });

    const moved = projectBalanceDelta(
      await updateProjectTokenBalance({
        context,
        version,
        projectId: projectId,
        tokenContext,
        block: event.block,
      }),
      amount,
      amountUsd
    );

    // update project
    const updatedProject = await context.db
      .update(project, {
        chainId: context.chain.id,
        projectId: Number(projectId),
        version,
      })
      .set((p) => ({
        balance: p.balance + moved.delta,
        balanceUsd: p.balanceUsd + moved.deltaUsd,
      }));

    const projectPayerAddress = await findProjectPayerAddress({
      context,
      version,
      projectId: Number(projectId),
      caller: event.args.caller,
    });

    if (projectPayerAddress) {
      await updateProjectPayerStats({
        context,
        version,
        projectId: Number(projectId),
        address: projectPayerAddress,
        amount,
        amountUsd,
        timestamp: Number(event.block.timestamp),
        mode: "addToBalance",
      });
    }

    await onProjectStatsUpdated({
      projectId,
      version,
      event,
      context,
      _project: updatedProject,
    });

    // insert event
    const { id } = await context.db.insert(addToBalanceEvent).values({
      ...getEventParams({ event, context }),
      suckerGroupId: updatedProject.suckerGroupId,
      projectId: Number(projectId),
      amount,
      amountUsd,
      token: tokenContext?.token,
      decimals: tokenContext?.decimals,
      tokenSymbol: tokenContext?.symbol,
      memo,
      metadata,
      returnedFees,
      version,
    });
    await insertActivityEvent("addToBalanceEvent", {
      id,
      event,
      context,
      projectId,
      suckerGroupId: updatedProject.suckerGroupId,
      version,
    });
  } catch (e) {
    console.error("JBMultiTerminal:AddToBalance", e);
  }
});

ponder.on("JBMultiTerminal:SendPayouts", async ({ event, context }) => {
  try {
    const {
      projectId: _projectId,
      amount,
      amountPaidOut,
      netLeftoverPayoutAmount,
      fee,
      rulesetCycleNumber,
      rulesetId,
    } = event.args;

    const { timestamp } = event.block;

    const projectId = Number(_projectId);

    const version = getVersion(event, "jbMultiTerminal");

    const _project = await context.db.find(project, {
      chainId: context.chain.id,
      projectId: projectId,
      version,
    });

    if (!_project) {
      throw new Error("Missing project");
    }

    // One 18-dec USD-per-whole-token rate reused for every conversion. The
    // previous 1e18-sized usdPriceForToken probe returned token-decimal-scaled
    // values, so USD figures for non-18-decimal accounting tokens were wrong.
    // Pre-V6 events keep the project's last-set accounting context. A V6
    // event whose token is unknown is valued at 0, never as the project's.
    const tokenContext =
      version === 6
        ? await terminalEventToken({
            event,
            context,
            kind: "payout",
            projectId: _projectId,
          })
        : null;
    const priced = version === 6 ? tokenContext : _project;
    const usdRate = await usdRate18ForToken({
      context,
      version,
      projectId: _projectId,
      currency: priced?.currency ?? null,
      token: priced?.token ?? null,
      timestamp,
    });
    const scale = BigInt(10) ** BigInt(priced?.decimals ?? 18);
    const amountUsd = usdRate > 0 ? (amount * usdRate) / scale : BigInt(0);
    const amountPaidOutUsd = usdRate > 0 ? (amountPaidOut * usdRate) / scale : BigInt(0);
    const feeUsd = usdRate > 0 ? (fee * usdRate) / scale : BigInt(0);

    const moved = projectBalanceDelta(
      await updateProjectTokenBalance({
        context,
        version,
        projectId: projectId,
        tokenContext,
        block: event.block,
      }),
      -amountPaidOut,
      -amountPaidOutUsd
    );

    // update project
    const updatedProject = await context.db
      .update(project, {
        chainId: context.chain.id,
        projectId: projectId,
        version,
      })
      .set((p) => ({
        balance: p.balance + moved.delta,
        balanceUsd: p.balanceUsd + moved.deltaUsd,
      }));

    const { suckerGroupId } = updatedProject;

    await onProjectStatsUpdated({
      projectId,
      version,
      event,
      context,
      _project: updatedProject,
    });

    // insert event
    const { id } = await context.db.insert(sendPayoutsEvent).values({
      ...getEventParams({ event, context }),
      suckerGroupId,
      projectId: Number(projectId),
      amount,
      amountUsd,
      token: tokenContext?.token,
      decimals: tokenContext?.decimals,
      tokenSymbol: tokenContext?.symbol,
      amountPaidOut,
      amountPaidOutUsd,
      netLeftoverPayoutAmount,
      fee,
      feeUsd,
      rulesetId: Number(rulesetId),
      rulesetCycleNumber: Number(rulesetCycleNumber),
      version,
    });
    await insertActivityEvent("sendPayoutsEvent", {
      id,
      event,
      context,
      projectId,
      suckerGroupId,
      version,
    });
  } catch (e) {
    console.error("JBMultiTerminal:SendPayouts", e);
  }
});

ponder.on("JBMultiTerminal:SendPayoutToSplit", async ({ event, context }) => {
  try {
    const {
      projectId: _projectId,
      amount,
      netAmount,
      rulesetId,
      split,
      group,
    } = event.args;
    const projectId = Number(_projectId);

    const version = getVersion(event, "jbMultiTerminal");

    const _project = await context.db.find(project, {
      projectId,
      chainId: context.chain.id,
      version,
    });

    if (!_project) {
      throw new Error("Missing project");
    }

    // The payout's own record call; a split carries a share of its amount.
    // Pre-V6 events keep the project's last-set accounting context. A V6
    // event whose token is unknown is valued at 0, never as the project's.
    const tokenContext =
      version === 6
        ? await terminalEventToken({
            event,
            context,
            kind: "payout",
            projectId: _projectId,
          })
        : null;
    const priced = version === 6 ? tokenContext : _project;

    // insert event
    const { id } = await context.db.insert(sendPayoutToSplitEvent).values({
      ...getEventParams({ event, context }),
      suckerGroupId: _project.suckerGroupId,
      projectId: projectId,
      amount,
      amountUsd: await usdPriceForToken({
        context,
        version,
        projectId: _projectId,
        amount,
        currency: priced?.currency ?? null,
        token: priced?.token ?? null,
        decimals: priced?.decimals ?? null,
        timestamp: event.block.timestamp,
      }),
      token: tokenContext?.token,
      decimals: tokenContext?.decimals,
      tokenSymbol: tokenContext?.symbol,
      netAmount,
      rulesetId: Number(rulesetId),
      group,
      beneficiary: split.beneficiary,
      lockedUntil: BigInt(split.lockedUntil),
      hook: split.hook,
      percent: split.percent,
      preferAddToBalance: split.preferAddToBalance,
      splitProjectId: Number(split.projectId),
      version,
    });
    await insertActivityEvent("sendPayoutToSplitEvent", {
      id,
      event,
      context,
      projectId,
      suckerGroupId: _project.suckerGroupId,
      version,
    });

    // DistributeToPayoutSplitEvent always occurs right after the Pay event, in the case of split payments to projects
    if (split.projectId > 0) {
      const latestPayEvent = await getLatestPayEvent({ context });

      if (latestPayEvent?.projectId !== Number(split.projectId)) {
        throw new Error(
          `Mismatched latest pay event: tx: ${event.transaction.hash}, chain: ${context.chain.id}, projectId: ${split.projectId}`
        );
      }

      await context.db.update(payEvent, latestPayEvent).set({
        distributionFromProjectId: projectId,
      });
    }
  } catch (e) {
    console.error("JBMultiTerminal:SendPayoutToSplit", e);
  }
});

ponder.on("JBMultiTerminal:CashOutTokens", async ({ event, context }) => {
  try {
    const {
      projectId: _projectId,
      cashOutCount,
      beneficiary,
      cashOutTaxRate,
      holder,
      reclaimAmount,
      metadata,
      rulesetCycleNumber,
      rulesetId,
    } = event.args;
    const { id: chainId } = context.chain;

    const projectId = Number(_projectId);

    const version = getVersion(event, "jbMultiTerminal");

    const _project = await context.db.find(project, {
      projectId,
      chainId: context.chain.id,
      version,
    });

    if (!_project) {
      throw new Error("Missing project");
    }

    // Pre-V6 events keep the project's last-set accounting context. A V6
    // event whose token is unknown is valued at 0, never as the project's.
    const tokenContext =
      version === 6
        ? await terminalEventToken({
            event,
            context,
            kind: "cashOut",
            projectId: _projectId,
          })
        : null;
    const priced = version === 6 ? tokenContext : _project;

    const reclaimAmountUsd = await usdPriceForToken({
      context,
      version,
      projectId: _projectId,
      amount: reclaimAmount,
      currency: priced?.currency ?? null,
      token: priced?.token ?? null,
      decimals: priced?.decimals ?? null,
      timestamp: event.block.timestamp,
    });

    const moved = projectBalanceDelta(
      await updateProjectTokenBalance({
        context,
        version,
        projectId: projectId,
        tokenContext,
        block: event.block,
      }),
      -reclaimAmount,
      -reclaimAmountUsd
    );

    // update project
    const updatedProject = await context.db
      .update(project, {
        projectId,
        chainId,
        version,
      })
      .set((p) => ({
        redeemCount: p.redeemCount + 1,
        redeemVolume: p.redeemVolume + reclaimAmount,
        redeemVolumeUsd: p.redeemVolumeUsd + reclaimAmountUsd,
        balance: p.balance + moved.delta,
        balanceUsd: p.balanceUsd + moved.deltaUsd,
      }));

    const { suckerGroupId } = updatedProject;

    await onProjectStatsUpdated({
      version,
      projectId,
      event,
      context,
      _project: updatedProject,
    });

    // insert event
    const { id } = await context.db.insert(cashOutTokensEvent).values({
      ...getEventParams({ event, context }),
      suckerGroupId,
      projectId,
      cashOutCount,
      beneficiary,
      holder,
      reclaimAmount,
      reclaimAmountUsd,
      token: tokenContext?.token,
      decimals: tokenContext?.decimals,
      tokenSymbol: tokenContext?.symbol,
      metadata,
      cashOutTaxRate,
      rulesetCycleNumber,
      rulesetId,
      version,
    });
    await insertActivityEvent("cashOutTokensEvent", {
      id,
      event,
      context,
      projectId,
      suckerGroupId,
      version,
    });
  } catch (e) {
    console.error("JBMultiTerminal:CashOutTokens", e);
  }
});

ponder.on("JBMultiTerminal:UseAllowance", async ({ event, context }) => {
  try {
    const {
      projectId,
      amount,
      amountPaidOut,
      netAmountPaidOut,
      beneficiary,
      feeBeneficiary,
      memo,
      rulesetCycleNumber,
      rulesetId,
    } = event.args;

    const version = getVersion(event, "jbMultiTerminal");

    const _project = await context.db.find(project, {
      chainId: context.chain.id,
      projectId: Number(projectId),
      version,
    });

    if (!_project) {
      throw new Error("Missing project");
    }

    // Pre-V6 events keep the project's last-set accounting context. A V6
    // event whose token is unknown is valued at 0, never as the project's.
    const tokenContext =
      version === 6
        ? await terminalEventToken({
            event,
            context,
            kind: "useAllowance",
            projectId,
          })
        : null;
    const priced = version === 6 ? tokenContext : _project;

    const amountPaidOutUsd = await usdPriceForToken({
      context,
      version,
      projectId,
      amount: amountPaidOut,
      currency: priced?.currency ?? null,
      token: priced?.token ?? null,
      decimals: priced?.decimals ?? null,
      timestamp: event.block.timestamp,
    });

    const moved = projectBalanceDelta(
      await updateProjectTokenBalance({
        context,
        version,
        projectId: projectId,
        tokenContext,
        block: event.block,
      }),
      -amountPaidOut,
      -amountPaidOutUsd
    );

    // update project
    const updatedProject = await context.db
      .update(project, {
        chainId: context.chain.id,
        projectId: Number(projectId),
        version,
      })
      .set((p) => ({
        balance: p.balance + moved.delta,
        balanceUsd: p.balanceUsd + moved.deltaUsd,
      }));

    const { suckerGroupId } = updatedProject;

    await onProjectStatsUpdated({
      projectId,
      version,
      event,
      context,
      _project: updatedProject,
    });

    // insert event
    const { id } = await context.db.insert(useAllowanceEvent).values({
      ...getEventParams({ event, context }),
      suckerGroupId,
      projectId: Number(projectId),
      amount,
      token: tokenContext?.token,
      decimals: tokenContext?.decimals,
      tokenSymbol: tokenContext?.symbol,
      amountPaidOut,
      netAmountPaidOut,
      beneficiary,
      feeBeneficiary,
      memo,
      rulesetCycleNumber: Number(rulesetCycleNumber),
      rulesetId: Number(rulesetId),
      version,
    });
    await insertActivityEvent("useAllowanceEvent", {
      id,
      event,
      context,
      projectId,
      suckerGroupId,
      version,
    });
  } catch (e) {
    console.error("JBMultiTerminal:UseAllowance", e);
  }
});

ponder.on("JBMultiTerminal:Pay", async ({ event, context }) => {
  try {
    const {
      projectId: _projectId,
      amount,
      beneficiary,
      memo,
      newlyIssuedTokenCount,
      payer,
    } = event.args;
    const { id: chainId } = context.chain;

    const projectId = Number(_projectId);

    const version = getVersion(event, "jbMultiTerminal");

    if (version === 6) {
      await abandonBuybackMint(context, {
        txHash: event.transaction.hash,
        terminal: event.log.address,
        projectId,
      });
    }

    const _project = await context.db.find(project, {
      projectId,
      chainId: context.chain.id,
      version,
    });

    if (!_project) {
      throw new Error("Missing project");
    }

    // Pre-V6 events keep the project's last-set accounting context. A V6
    // event whose token is unknown is valued at 0, never as the project's.
    const tokenContext =
      version === 6
        ? await terminalEventToken({
            event,
            context,
            kind: "pay",
            projectId: _projectId,
          })
        : null;
    const priced = version === 6 ? tokenContext : _project;

    const amountUsd = await usdPriceForToken({
      context,
      version,
      projectId: _projectId,
      amount,
      currency: priced?.currency ?? null,
      token: priced?.token ?? null,
      decimals: priced?.decimals ?? null,
      timestamp: event.block.timestamp,
    });

    const projectPayerAddress = await findProjectPayerAddress({
      context,
      version,
      projectId,
      caller: event.args.caller,
    });

    if (projectPayerAddress) {
      await updateProjectPayerStats({
        context,
        version,
        projectId,
        address: projectPayerAddress,
        amount,
        amountUsd,
        timestamp: Number(event.block.timestamp),
        mode: "pay",
      });
    }

    const payerParticipant = await context.db.find(participant, {
      address: payer,
      projectId,
      chainId,
      version,
    });

    const moved = projectBalanceDelta(
      await updateProjectTokenBalance({
        context,
        version,
        projectId: projectId,
        tokenContext,
        volumeDelta: amount,
        block: event.block,
      }),
      amount,
      amountUsd
    );

    // update project
    const updatedProject = await context.db
      .update(project, {
        projectId,
        chainId,
        version,
      })
      .set((p) => ({
        balance: p.balance + moved.delta,
        balanceUsd: p.balanceUsd + moved.deltaUsd,
        volume: p.volume + amount,
        volumeUsd: p.volumeUsd + amountUsd,
        paymentsCount: p.paymentsCount + 1,
        contributorsCount: p.contributorsCount + (payerParticipant ? 0 : 1),
      }));

    const { suckerGroupId, isRevnet, isHomerun, isSticky } = updatedProject;

    // insert/update payer participant
    const _participant = await context.db
      .insert(participant)
      .values({
        address: payer,
        chainId,
        projectId,
        createdAt: Number(event.block.timestamp),
        volume: amount,
        volumeUsd: amountUsd,
        lastPaidTimestamp: Number(event.block.timestamp),
        suckerGroupId,
        isRevnet,
        isHomerun,
        isSticky,
        version,
      })
      .onConflictDoUpdate((p) => ({
        volume: p.volume + amount,
        volumeUsd: p.volumeUsd + amountUsd,
        lastPaidTimestamp: Number(event.block.timestamp),
        paymentsCount: p.paymentsCount + 1,
        suckerGroupId,
        isRevnet,
        isHomerun,
        isSticky,
      }));
    await setParticipantSnapshot({ participant: _participant, context, event });

    // insert/update payer wallet
    await context.db
      .insert(wallet)
      .values({
        address: payer,
        volume: amount,
        volumeUsd: amountUsd,
      })
      .onConflictDoUpdate((w) => ({
        volume: w.volume + amount,
        volumeUsd: w.volumeUsd + amountUsd,
      }));

    // insert event
    const { id } = await context.db.insert(payEvent).values({
      ...getEventParams({ event, context }),
      suckerGroupId,
      projectId,
      amount,
      amountUsd,
      token: tokenContext?.token,
      decimals: tokenContext?.decimals,
      tokenSymbol: tokenContext?.symbol,
      beneficiary,
      memo,
      newlyIssuedTokenCount,
      version,
    });
    await insertActivityEvent("payEvent", {
      id,
      event,
      context,
      projectId,
      suckerGroupId,
      version,
    });

    // will update project trending score (uses raw SQL, updates project in DB).
    // Must run AFTER the payEvent insert above: trending is derived from payEvent rows,
    // so running it earlier would leave this payment out of the window.
    await handleTrendingPayment(event.block.timestamp, context);

    // Re-fetch ONLY to get trending values that handleTrendingPayment updated
    const projectAfterTrending = await context.db.find(project, {
      projectId,
      chainId,
      version,
    });

    // Merge: use updatedProject for our changes (balance, volume, etc.)
    // but copy trending fields from re-fetch
    const projectForMoment = {
      ...updatedProject,
      trendingScore: projectAfterTrending?.trendingScore ?? updatedProject.trendingScore,
      trendingVolume: projectAfterTrending?.trendingVolume ?? updatedProject.trendingVolume,
      trendingPaymentsCount: projectAfterTrending?.trendingPaymentsCount ?? updatedProject.trendingPaymentsCount,
    };

    await onProjectStatsUpdated({
      projectId,
      version,
      event,
      context,
      _project: projectForMoment,
    });

    // beneficiary participant/wallet will be handled on token mint
  } catch (error) {
    console.error("JBMultiTerminal:Pay", {
      chain: context.chain.id,
      tx: event.transaction.hash,
      error,
    });
  }
});

ponder.on("JBMultiTerminal:HookAfterRecordPay", async ({ event, context }) => {
  try {
    const version = getVersion(event, "jbMultiTerminal");
    const projectId = Number(event.args.context.projectId);
    const amount = event.args.specificationAmount;
    const paid = event.args.context.amount;

    if (version === 6) {
      await priceBuybackMint(context, {
        txHash: event.transaction.hash,
        terminal: event.log.address,
        projectId,
        hook: event.args.hook,
        currency: BigInt(paid.currency),
      });
    }

    if (amount === BigInt(0)) return;

    const _project = await context.db.find(project, {
      chainId: context.chain.id,
      projectId,
      version,
    });

    if (!_project) {
      throw new Error("Missing project");
    }

    // Valued at the same block as the pay that funded it, so a buyback-routed
    // payment nets to zero in balanceUsd just as it does in balance.
    const amountUsd = await usdPriceForToken({
      context,
      version,
      projectId: BigInt(projectId),
      amount,
      currency: BigInt(paid.currency),
      token: paid.token,
      decimals: paid.decimals,
      timestamp: event.block.timestamp,
    });

    // The forwarded amount names its own token.
    const moved = projectBalanceDelta(
      await updateProjectTokenBalance({
        context,
        version,
        projectId,
        tokenContext:
          version === 6
            ? {
                token: paid.token,
                decimals: paid.decimals,
                currency: BigInt(paid.currency),
                symbol: await knownTokenSymbol(context, projectId, paid.token),
              }
            : null,
        block: event.block,
      }),
      -amount,
      -amountUsd
    );

    const updatedProject = await context.db
      .update(project, {
        chainId: context.chain.id,
        projectId,
        version,
      })
      .set((p) => ({
        balance: p.balance + moved.delta,
        balanceUsd: p.balanceUsd + moved.deltaUsd,
      }));

    await onProjectStatsUpdated({
      projectId,
      version,
      event,
      context,
      _project: updatedProject,
    });
  } catch (e) {
    console.error("JBMultiTerminal:HookAfterRecordPay", e);
  }
});

ponder.on("JBMultiTerminal:ProcessFee", async ({ event, context }) => {
  // The fee as the paying project's terminal reports it. A fee paid to the fee project in another
  // way than a Pay on this terminal has no pay to mark below, so it is recorded on its own.
  try {
    const { projectId: _projectId, token, amount, wasHeld, beneficiary } =
      event.args;
    const projectId = Number(_projectId);

    const version = getVersion(event, "jbMultiTerminal");

    const _project = await context.db.find(project, {
      chainId: context.chain.id,
      projectId,
      version,
    });

    if (!_project) {
      throw new Error("Missing project");
    }

    await context.db.insert(processFeeEvent).values({
      ...getEventParams({ event, context }),
      version,
      projectId,
      suckerGroupId: _project.suckerGroupId,
      token,
      amount,
      wasHeld,
      beneficiary,
    });
  } catch (e) {
    console.error("JBMultiTerminal:ProcessFee", e);
  }

  try {
    const latestPayEvent = await getLatestPayEvent({
      context,
    });

    if (latestPayEvent?.projectId !== 1) {
      throw new Error(
        "Latest PayEvent projectId != 1" +
          ` (${latestPayEvent?.projectId}), tx: ${context.chain.id} ${event.transaction.hash}`
      );
    }

    await context.db
      .update(payEvent, latestPayEvent)
      .set({ feeFromProject: Number(event.args.projectId) });
  } catch (e) {
    console.error("JBMultiTerminal:ProcessFee", e);
  }
});

// Balance movements no other handler sees; each names its token.
async function onTokenBalanceMoved(
  name: string,
  { event, context }: { event: any; context: Context }
) {
  try {
    const version = getVersion(event, "jbMultiTerminal");
    if (version !== 6) return;
    const projectId: bigint = event.args.projectId;
    const { delta, deltaUsd } = await refreshProjectTokenBalance({
      context,
      version,
      projectId,
      token: event.args.token,
      block: event.block,
    });
    if (delta === BigInt(0) && deltaUsd === BigInt(0)) return;
    const updatedProject = await context.db
      .update(project, { chainId: context.chain.id, projectId: Number(projectId), version })
      .set((p) => ({ balance: p.balance + delta, balanceUsd: p.balanceUsd + deltaUsd }));
    await onProjectStatsUpdated({ projectId, version, event, context, _project: updatedProject });
  } catch (e) {
    console.error(name, e);
  }
}

ponder.on("JBMultiTerminal:FeeReverted", (args) => onTokenBalanceMoved("JBMultiTerminal:FeeReverted", args));
ponder.on("JBMultiTerminal:MigrateTerminal", (args) => onTokenBalanceMoved("JBMultiTerminal:MigrateTerminal", args));

ponder.on(
  "JBMultiTerminal:SetAccountingContext",
  async ({ event, context }) => {
    try {
      const version = getVersion(event, "jbMultiTerminal");

      const token = event.args.context.token;

      const tokenSymbol = (await tokenSymbolOf(context, token)) ?? "ETH";

      await context.db
        .update(project, {
          projectId: Number(event.args.projectId),
          chainId: context.chain.id,
          version,
        })
        .set((p) => ({
          currency: BigInt(event.args.context.currency),
          decimals: event.args.context.decimals,
          token,
          tokenSymbol,
          // The terminal reverts on a token it already accepts, so each event adds one.
          accountingTokenCount: p.accountingTokenCount + 1,
        }));
    } catch (e) {
      console.error("JBMultiTerminal:SetAccountingContext", e);
    }
  }
);
