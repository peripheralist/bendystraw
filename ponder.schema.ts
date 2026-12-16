import {
  index,
  onchainEnum,
  onchainTable,
  PgEnumColumnBuilder,
  primaryKey,
  relations,
  OnchainEnum,
} from "ponder";

// hacky extraction of `PgColumnsBuilders` type that isn't exported by ponder
type PGCB<
  name extends string = string,
  columns extends Record<string, any> = Record<string, any>,
  record extends Record<string, any> = Record<string, any>
> = Parameters<typeof onchainTable<name, columns, record>>[1] extends
  | columns
  | ((columnTypes: infer ColumnTypes) => columns)
  ? ColumnTypes
  : never;

export const uniqueId = (t: PGCB) => ({
  id: t
    .text()
    .notNull()
    .$default(() => crypto.randomUUID())
    .primaryKey(),
});
export const chainId = (t: PGCB) => ({ chainId: t.integer().notNull() });
export const timestamp = (t: PGCB) => ({ timestamp: t.integer().notNull() });
export const logIndex = (t: PGCB) => ({ logIndex: t.integer().notNull() });
export const createdAt = (t: PGCB) => ({ createdAt: t.integer().notNull() });
export const txHash = (t: PGCB) => ({ txHash: t.hex().notNull() });
export const caller = (t: PGCB) => ({ caller: t.hex().notNull() });
export const from = (t: PGCB) => ({ from: t.hex().notNull() });
export const projectId = (t: PGCB) => ({ projectId: t.integer().notNull() });
export const suckerGroupId = (t: PGCB) => ({
  suckerGroupId: t.text().notNull(),
});
export const version = (t: PGCB) => ({ version: t.integer().notNull() });
// The token a V6 terminal event moved, its decimals and symbol. Null before V6,
// and for a V6 event whose token could not be resolved (valued at 0 USD). The
// symbol is also null for a token that does not answer `symbol()`.
export const eventToken = (t: PGCB) => ({
  token: t.hex(),
  decimals: t.integer(),
  tokenSymbol: t.text(),
});

export const eventParams = (t: PGCB) => ({
  ...uniqueId(t),
  ...chainId(t),
  ...version(t),
  ...txHash(t),
  ...timestamp(t),
  ...caller(t),
  ...from(t),
  ...logIndex(t),
});

export const activityEventType = onchainEnum("activity_event_type", [
  "accountingSyncEvent",
  "addNftTierEvent",
  "addToBalanceEvent",
  "autoIssueEvent",
  "borrowLoanEvent",
  "bridgeClaimEvent",
  "bridgeToOutboxEvent",
  "bridgeToRemoteEvent",
  "burnEvent",
  "buybackPoolEvent",
  "cashOutTokensEvent",
  "decorateBannyEvent",
  "deployErc20Event",
  "inboxRootReceivedEvent",
  "liquidateLoanEvent",
  "manualBurnEvent",
  "manualMintTokensEvent",
  "mintNftEvent",
  "mintTokensEvent",
  "operatorPermissionsSetEvent",
  "payEvent",
  "projectCreateEvent",
  "projectTransferEvent",
  "reallocateLoanEvent",
  "repayLoanEvent",
  "removeNftTierEvent",
  "rulesetQueuedEvent",
  "sendPayoutToSplitEvent",
  "sendPayoutsEvent",
  "sendReservedTokensToSplitEvent",
  "sendReservedTokensToSplitsEvent",
  "setUriEvent",
  "swapEvent",
  "useAllowanceEvent",
]);

export const activityEvent = onchainTable("activity_event", (t) => ({
  ...uniqueId(t),
  ...chainId(t),
  ...from(t),
  ...timestamp(t),
  ...txHash(t),
  ...projectId(t),
  ...suckerGroupId(t),
  ...version(t),
  type: activityEventType("activity_event_type"),
  accountingSyncEvent: t.text(),
  addNftTierEvent: t.text(),
  addToBalanceEvent: t.text(),
  autoIssueEvent: t.text(),
  burnEvent: t.text(),
  borrowLoanEvent: t.text(),
  bridgeClaimEvent: t.text(),
  bridgeToOutboxEvent: t.text(),
  bridgeToRemoteEvent: t.text(),
  buybackPoolEvent: t.text(),
  cashOutTokensEvent: t.text(),
  decorateBannyEvent: t.text(),
  deployErc20Event: t.text(),
  inboxRootReceivedEvent: t.text(),
  liquidateLoanEvent: t.text(),
  manualBurnEvent: t.text(),
  manualMintTokensEvent: t.text(),
  mintNftEvent: t.text(),
  mintTokensEvent: t.text(),
  operatorPermissionsSetEvent: t.text(),
  payEvent: t.text(),
  projectCreateEvent: t.text(),
  projectTransferEvent: t.text(),
  repayLoanEvent: t.text(),
  reallocateLoanEvent: t.text(),
  removeNftTierEvent: t.text(),
  rulesetQueuedEvent: t.text(),
  sendPayoutsEvent: t.text(),
  sendPayoutToSplitEvent: t.text(),
  sendReservedTokensToSplitEvent: t.text(),
  sendReservedTokensToSplitsEvent: t.text(),
  setUriEvent: t.text(),
  swapEvent: t.text(),
  useAllowanceEvent: t.text(),
}));

export const activityEventRelations = relations(activityEvent, ({ one }) => ({
  suckerGroup: one(suckerGroup, {
    fields: [activityEvent.suckerGroupId],
    references: [suckerGroup.id],
  }),
  project: one(project, {
    fields: [
      activityEvent.projectId,
      activityEvent.chainId,
      activityEvent.version,
    ],
    references: [project.projectId, project.chainId, project.version],
  }),

  accountingSyncEvent: one(accountingSyncEvent, {
    fields: [activityEvent.accountingSyncEvent],
    references: [accountingSyncEvent.id],
  }),
  addNftTierEvent: one(addNftTierEvent, {
    fields: [activityEvent.addNftTierEvent],
    references: [addNftTierEvent.id],
  }),
  addToBalanceEvent: one(addToBalanceEvent, {
    fields: [activityEvent.addToBalanceEvent],
    references: [addToBalanceEvent.id],
  }),
  autoIssueEvent: one(autoIssueEvent, {
    fields: [activityEvent.autoIssueEvent],
    references: [autoIssueEvent.id],
  }),
  burnEvent: one(burnEvent, {
    fields: [activityEvent.burnEvent],
    references: [burnEvent.id],
  }),
  borrowLoanEvent: one(borrowLoanEvent, {
    fields: [activityEvent.borrowLoanEvent],
    references: [borrowLoanEvent.id],
  }),
  bridgeClaimEvent: one(bridgeClaimEvent, {
    fields: [activityEvent.bridgeClaimEvent],
    references: [bridgeClaimEvent.id],
  }),
  bridgeToOutboxEvent: one(bridgeToOutboxEvent, {
    fields: [activityEvent.bridgeToOutboxEvent],
    references: [bridgeToOutboxEvent.id],
  }),
  bridgeToRemoteEvent: one(bridgeToRemoteEvent, {
    fields: [activityEvent.bridgeToRemoteEvent],
    references: [bridgeToRemoteEvent.id],
  }),
  buybackPoolEvent: one(buybackPoolEvent, {
    fields: [activityEvent.buybackPoolEvent],
    references: [buybackPoolEvent.id],
  }),
  cashOutTokensEvent: one(cashOutTokensEvent, {
    fields: [activityEvent.cashOutTokensEvent],
    references: [cashOutTokensEvent.id],
  }),
  decorateBannyEvent: one(decorateBannyEvent, {
    fields: [activityEvent.decorateBannyEvent],
    references: [decorateBannyEvent.id],
  }),
  deployErc20Event: one(deployErc20Event, {
    fields: [activityEvent.deployErc20Event],
    references: [deployErc20Event.id],
  }),
  inboxRootReceivedEvent: one(inboxRootReceivedEvent, {
    fields: [activityEvent.inboxRootReceivedEvent],
    references: [inboxRootReceivedEvent.id],
  }),
  liquidateLoanEvent: one(liquidateLoanEvent, {
    fields: [activityEvent.liquidateLoanEvent],
    references: [liquidateLoanEvent.id],
  }),
  manualBurnEvent: one(manualBurnEvent, {
    fields: [activityEvent.manualBurnEvent],
    references: [manualBurnEvent.id],
  }),
  manualMintTokensEvent: one(manualMintTokensEvent, {
    fields: [activityEvent.manualMintTokensEvent],
    references: [manualMintTokensEvent.id],
  }),
  mintNftEvent: one(mintNftEvent, {
    fields: [activityEvent.mintNftEvent],
    references: [mintNftEvent.id],
  }),
  mintTokensEvent: one(mintTokensEvent, {
    fields: [activityEvent.mintTokensEvent],
    references: [mintTokensEvent.id],
  }),
  operatorPermissionsSetEvent: one(operatorPermissionsSetEvent, {
    fields: [activityEvent.operatorPermissionsSetEvent],
    references: [operatorPermissionsSetEvent.id],
  }),
  payEvent: one(payEvent, {
    fields: [activityEvent.payEvent],
    references: [payEvent.id],
  }),
  projectCreateEvent: one(projectCreateEvent, {
    fields: [activityEvent.projectCreateEvent],
    references: [projectCreateEvent.id],
  }),
  projectTransferEvent: one(projectTransferEvent, {
    fields: [activityEvent.projectTransferEvent],
    references: [projectTransferEvent.id],
  }),
  repayLoanEvent: one(repayLoanEvent, {
    fields: [activityEvent.repayLoanEvent],
    references: [repayLoanEvent.id],
  }),
  reallocateLoanEvent: one(reallocateLoanEvent, {
    fields: [activityEvent.reallocateLoanEvent],
    references: [reallocateLoanEvent.id],
  }),
  removeNftTierEvent: one(removeNftTierEvent, {
    fields: [activityEvent.removeNftTierEvent],
    references: [removeNftTierEvent.id],
  }),
  rulesetQueuedEvent: one(rulesetQueuedEvent, {
    fields: [activityEvent.rulesetQueuedEvent],
    references: [rulesetQueuedEvent.id],
  }),
  sendPayoutsEvent: one(sendPayoutsEvent, {
    fields: [activityEvent.sendPayoutsEvent],
    references: [sendPayoutsEvent.id],
  }),
  sendPayoutToSplitEvent: one(sendPayoutToSplitEvent, {
    fields: [activityEvent.sendPayoutToSplitEvent],
    references: [sendPayoutToSplitEvent.id],
  }),
  sendReservedTokensToSplitEvent: one(sendReservedTokensToSplitEvent, {
    fields: [activityEvent.sendReservedTokensToSplitEvent],
    references: [sendReservedTokensToSplitEvent.id],
  }),
  sendReservedTokensToSplitsEvent: one(sendReservedTokensToSplitsEvent, {
    fields: [activityEvent.sendReservedTokensToSplitsEvent],
    references: [sendReservedTokensToSplitsEvent.id],
  }),
  setUriEvent: one(setUriEvent, {
    fields: [activityEvent.setUriEvent],
    references: [setUriEvent.id],
  }),
  swapEvent: one(swapEvent, {
    fields: [activityEvent.swapEvent],
    references: [swapEvent.id],
  }),
  useAllowanceEvent: one(useAllowanceEvent, {
    fields: [activityEvent.useAllowanceEvent],
    references: [useAllowanceEvent.id],
  }),
}));

export const addToBalanceEvent = onchainTable("add_to_balance_event", (t) => ({
  ...eventParams(t),
  ...eventToken(t),
  ...projectId(t),
  ...suckerGroupId(t),
  amount: t.bigint().notNull(),
  // 18-dec USD value of `amount` at this block. Payments carry amountUsd, and
  // "inflows = volume + Σ addToBalance" needs the same for direct additions —
  // without it, clients can only misvalue historical adds at a present rate.
  amountUsd: t.bigint().notNull().default(BigInt(0)),
  memo: t.text(),
  metadata: t.hex().notNull(),
  returnedFees: t.bigint().notNull(),
}));

export const addToBalanceEventRelations = relations(
  addToBalanceEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        addToBalanceEvent.projectId,
        addToBalanceEvent.chainId,
        addToBalanceEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const autoIssueEvent = onchainTable("auto_issue_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  stageId: t.bigint().notNull(),
  beneficiary: t.hex().notNull(),
  count: t.bigint().notNull(),
}));

export const autoIssueEventRelations = relations(autoIssueEvent, ({ one }) => ({
  project: one(project, {
    fields: [
      autoIssueEvent.chainId,
      autoIssueEvent.projectId,
      autoIssueEvent.version,
    ],
    references: [project.chainId, project.projectId, project.version],
  }),
}));

// V6 buyback activity. `direction` is "buy" or "sell" for an actual Uniswap
// V4 settlement, or "mint" when a payment's leftover is minted instead.
// Amounts are denominated from the project's perspective: terminalTokenAmount
// is the terminal-token side, projectTokenAmount is the project-token side.
export const swapEvent = onchainTable(
  "swap_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    direction: t.text().notNull(),
    poolId: t.hex(),
    terminalTokenAmount: t.bigint().notNull(),
    projectTokenAmount: t.bigint().notNull(),
    // The exact post-swap V4 spot price. Null for `mint`, which does not touch
    // the pool. Token ordering is recorded so clients can convert it without
    // reconstructing the PoolKey.
    sqrtPriceX96: t.bigint(),
    projectTokenIsCurrency0: t.boolean(),
    // USD per ONE whole terminal token (the pool's, or the paid token for `mint`) at THIS
    // block, 18-dec. The pool price above is denominated in it; a chart with a USD axis needs
    // the rate that was in force here, not today's, or it restates the past. Null where no
    // feed bridges the pair.
    accountingTokenUsdRate: t.bigint(),
  }),
  (t) => ({
    suckerGroupHistoryIdx: index().on(
      t.suckerGroupId,
      t.version,
      t.timestamp
    ),
    projectHistoryIdx: index().on(
      t.chainId,
      t.projectId,
      t.version,
      t.timestamp
    ),
  })
);

// A buyback leftover Mint waiting for its hook call's HookAfterRecordPay,
// which carries the currency that prices it. See util/buybackMintAmount.
export const pendingBuybackMint = onchainTable(
  "pending_buyback_mint",
  (t) => ({
    ...chainId(t),
    ...txHash(t),
    terminal: t.hex().notNull(),
    ...projectId(t),
    hook: t.hex().notNull(),
    swapEventId: t.text().notNull(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.txHash, t.terminal, t.projectId] }),
  })
);

export const swapEventRelations = relations(swapEvent, ({ one }) => ({
  project: one(project, {
    fields: [swapEvent.chainId, swapEvent.projectId, swapEvent.version],
    references: [project.chainId, project.projectId, project.version],
  }),
}));

// Current lookup state for registered V6 buyback pools. Unlike the event table
// below, this has a deterministic (chainId, poolId) key so indexing handlers
// can use Ponder's transaction-aware `db.find` during historical batches.
export const buybackPool = onchainTable(
  "buyback_pool",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...version(t),
    ...createdAt(t),
    poolId: t.hex().notNull(),
    terminalToken: t.hex().notNull(),
    currency0: t.hex().notNull(),
    currency1: t.hex().notNull(),
    projectTokenIsCurrency0: t.boolean().notNull(),
    initialSqrtPriceX96: t.bigint(),
    // The terminal token's accounting currency for the project, read on the
    // pool's first swap once the project accepts it (a project's currency for
    // a token never changes), so later swaps price without a read.
    terminalTokenCurrency: t.bigint(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.poolId] }),
  })
);

/**
 * An LP position in a Juicebox buyback pool, so clients can list a pool's
 * providers — or a wallet's own positions — without walking PoolManager logs
 * back to the pool's Initialize. Only positions in registered `buyback_pool`
 * rows are stored; every other Uniswap V4 position is ignored.
 */
export const buybackPoolPosition = onchainTable(
  "buyback_pool_position",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...version(t),
    ...createdAt(t),
    poolId: t.hex().notNull(),
    /** PositionManager NFT id, which is also the position's salt in the pool. */
    tokenId: t.bigint().notNull(),
    owner: t.hex().notNull(),
    tickLower: t.integer().notNull(),
    tickUpper: t.integer().notNull(),
    /** Live liquidity, as the pool records it. */
    liquidity: t.bigint().notNull(),
    /**
     * The position's fee checkpoint, mirroring the pool's. Stored so the next
     * modification can price the interval that just ended.
     */
    feeGrowthInside0LastX128: t.bigint().notNull(),
    feeGrowthInside1LastX128: t.bigint().notNull(),
    /**
     * Fees this position has already taken, summed over every modification.
     * The pool rewrites its checkpoint on each collect, so this total cannot be
     * recovered from live state — lifetime earnings are this plus whatever is
     * currently unclaimed.
     */
    feesClaimed0: t.bigint().notNull(),
    feesClaimed1: t.bigint().notNull(),
    /** Last block timestamp at which ownership or existence changed. */
    updatedAt: t.integer().notNull(),
    /** Burned positions are kept so a client can tell "gone" from "never seen". */
    burned: t.boolean().notNull().default(false),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.tokenId] }),
    poolIdx: index().on(t.chainId, t.poolId),
    ownerIdx: index().on(t.owner),
  })
);

/**
 * Every liquidity change in a registered buyback pool, as it happened. The
 * position table above holds only LIVE liquidity — each modification
 * overwrites it and a burn hides the row — so it cannot say what the pool held
 * last month. Replaying these deltas in order (each with the pool's price at
 * that block) rebuilds the pool's reserves at any past point.
 */
export const buybackPoolLiquidityEvent = onchainTable(
  "buyback_pool_liquidity_event",
  (t) => ({
    ...uniqueId(t),
    ...chainId(t),
    ...projectId(t),
    ...version(t),
    ...txHash(t),
    ...timestamp(t),
    ...logIndex(t),
    poolId: t.hex().notNull(),
    /** PositionManager NFT id, which is also the position's salt in the pool. */
    tokenId: t.bigint().notNull(),
    tickLower: t.integer().notNull(),
    tickUpper: t.integer().notNull(),
    /** Signed: negative for a decrease. Zero for a bare fee collect. */
    liquidityDelta: t.bigint().notNull(),
    /** The position's liquidity once this change applied. */
    liquidityAfter: t.bigint().notNull(),
    /** The pool's price at this block, so the change can be valued in place. */
    sqrtPriceX96: t.bigint(),
  }),
  (t) => ({
    poolHistoryIdx: index().on(t.chainId, t.poolId, t.timestamp),
    projectHistoryIdx: index().on(
      t.chainId,
      t.projectId,
      t.version,
      t.timestamp
    ),
  })
);

/**
 * Net liquidity per tick range in a registered buyback pool: every
 * ModifyLiquidity delta folded into its (tickLower, tickUpper) bucket. This is
 * the pool's live composition — what a client otherwise reconstructs by
 * replaying the whole event history — so it can be read in one small query
 * and valued at the current price.
 */
export const buybackPoolRange = onchainTable(
  "buyback_pool_range",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...version(t),
    poolId: t.hex().notNull(),
    tickLower: t.integer().notNull(),
    tickUpper: t.integer().notNull(),
    /** Sum of every liquidityDelta in this range; zero once fully withdrawn. */
    liquidity: t.bigint().notNull(),
    updatedAt: t.integer().notNull(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.poolId, t.tickLower, t.tickUpper] }),
    poolIdx: index().on(t.chainId, t.poolId),
  })
);

export const buybackPoolPositionRelations = relations(
  buybackPoolPosition,
  ({ one }) => ({
    project: one(project, {
      fields: [
        buybackPoolPosition.chainId,
        buybackPoolPosition.projectId,
        buybackPoolPosition.version,
      ],
      references: [project.chainId, project.projectId, project.version],
    }),
    pool: one(buybackPool, {
      fields: [buybackPoolPosition.chainId, buybackPoolPosition.poolId],
      references: [buybackPool.chainId, buybackPool.poolId],
    }),
  })
);

export const buybackPoolRelations = relations(buybackPool, ({ one }) => ({
  project: one(project, {
    fields: [buybackPool.chainId, buybackPool.projectId, buybackPool.version],
    references: [project.chainId, project.projectId, project.version],
  }),
}));

// Buyback hook pool registrations (V6 JBBuybackHook PoolAdded) — which Uniswap
// V4 pool backs a project's buyback for a given terminal token.
export const buybackPoolEvent = onchainTable(
  "buyback_pool_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    terminalToken: t.hex().notNull(),
    poolId: t.hex().notNull(),
    currency0: t.hex(),
    currency1: t.hex(),
    projectTokenIsCurrency0: t.boolean(),
    // Price when the pool was registered (the Initialize price for a new pool,
    // or slot0 at PoolAdded for an already initialized pool).
    initialSqrtPriceX96: t.bigint(),
  }),
  (t) => ({
    suckerGroupHistoryIdx: index().on(
      t.suckerGroupId,
      t.version,
      t.timestamp
    ),
    projectHistoryIdx: index().on(
      t.chainId,
      t.projectId,
      t.version,
      t.timestamp
    ),
  })
);

export const buybackPoolEventRelations = relations(
  buybackPoolEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        buybackPoolEvent.chainId,
        buybackPoolEvent.projectId,
        buybackPoolEvent.version,
      ],
      references: [project.chainId, project.projectId, project.version],
    }),
  })
);

export const borrowLoanEvent = onchainTable("borrow_loan_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  borrowAmount: t.bigint().notNull(),
  collateral: t.bigint().notNull(),
  sourceFeeAmount: t.bigint().notNull(),
  prepaidDuration: t.integer().notNull(),
  prepaidFeePercent: t.integer().notNull(),
  beneficiary: t.hex().notNull(),
  token: t.hex().notNull(),
  terminal: t.hex().notNull(),
}));

export const borrowLoanEventRelations = relations(
  borrowLoanEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        borrowLoanEvent.chainId,
        borrowLoanEvent.projectId,
        borrowLoanEvent.version,
      ],
      references: [project.chainId, project.projectId, project.version],
    }),
  })
);

export const burnEvent = onchainTable("burn_event", (t) => ({
  ...uniqueId(t),
  ...chainId(t),
  ...from(t),
  ...timestamp(t),
  ...txHash(t),
  ...projectId(t),
  ...suckerGroupId(t),
  ...version(t),
  amount: t.bigint().notNull(),
  creditAmount: t.bigint().notNull(),
  erc20Amount: t.bigint().notNull(),
}));

export const burnEventRelations = relations(burnEvent, ({ one }) => ({
  project: one(project, {
    fields: [burnEvent.projectId, burnEvent.chainId, burnEvent.version],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const cashOutTaxSnapshot = onchainTable(
  "cash_out_price_snapshot",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...suckerGroupId(t),
    ...version(t),
    start: t.bigint().notNull(),
    duration: t.bigint().notNull(),
    cashOutTax: t.integer().notNull(),
    rulesetId: t.bigint().notNull(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.version, t.chainId, t.projectId, t.rulesetId] }),
    suckerGroupHistoryIdx: index().on(t.suckerGroupId, t.start),
  })
);

export const cashOutTokensEvent = onchainTable(
  "cash_out_tokens_event",
  (t) => ({
    ...eventParams(t),
    ...eventToken(t),
    ...projectId(t),
    ...suckerGroupId(t),
    cashOutCount: t.bigint().notNull(),
    beneficiary: t.hex().notNull(),
    holder: t.hex().notNull(),
    reclaimAmount: t.bigint().notNull(),
    cashOutTaxRate: t.bigint().notNull(),
    reclaimAmountUsd: t.bigint().notNull(),
    metadata: t.hex().notNull(),
    rulesetCycleNumber: t.bigint().notNull(),
    rulesetId: t.bigint().notNull(),
  })
);

export const cashOutTokensEventRelations = relations(
  cashOutTokensEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        cashOutTokensEvent.projectId,
        cashOutTokensEvent.chainId,
        cashOutTokensEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const decorateBannyEvent = onchainTable("decorate_banny_event", (t) => ({
  ...eventParams(t),
  bannyBodyId: t.bigint().notNull(),
  outfitIds: t.bigint().array(),
  backgroundId: t.bigint(),
  tokenUri: t.text(),
  tokenUriMetadata: t.json(),
}));

export const decorateBannyEventRelations = relations(
  decorateBannyEvent,
  ({ one }) => ({
    bannyNft: one(nft, {
      fields: [
        decorateBannyEvent.bannyBodyId,
        decorateBannyEvent.chainId,
        decorateBannyEvent.version,
      ],
      references: [nft.tokenId, nft.chainId, nft.version],
    }),
  })
);

export const deployErc20Event = onchainTable("deploy_erc20_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  ...version(t),
  symbol: t.text().notNull(),
  name: t.text().notNull(),
  token: t.hex().notNull(),
}));

export const deployErc20EventRelations = relations(
  deployErc20Event,
  ({ one }) => ({
    project: one(project, {
      fields: [
        deployErc20Event.projectId,
        deployErc20Event.chainId,
        deployErc20Event.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const loan = onchainTable(
  "loan",
  (t) => ({
    id: t.bigint().notNull(),
    ...projectId(t),
    ...chainId(t),
    ...createdAt(t),
    ...version(t),
    borrowAmount: t.bigint().notNull(),
    collateral: t.bigint().notNull(),
    sourceFeeAmount: t.bigint().notNull(),
    prepaidDuration: t.integer().notNull(),
    prepaidFeePercent: t.integer().notNull(),
    beneficiary: t.hex().notNull(),
    owner: t.hex().notNull(),
    token: t.hex().notNull(),
    terminal: t.hex().notNull(),
    tokenUri: t.text(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.id, t.chainId, t.version] }),
  })
);

export const loanRelations = relations(loan, ({ one }) => ({
  project: one(project, {
    fields: [loan.projectId, loan.chainId, loan.version],
    references: [project.projectId, project.chainId, project.version],
  }),
  participant: one(participant, {
    fields: [loan.owner, loan.chainId, loan.version],
    references: [participant.address, participant.chainId, participant.version],
  }),
  wallet: one(wallet, {
    fields: [loan.owner],
    references: [wallet.address],
  }),
}));

export const liquidateLoanEvent = onchainTable("liquidate_loan_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  borrowAmount: t.bigint().notNull(),
  collateral: t.bigint().notNull(),
}));

export const liquidateLoanEventRelations = relations(
  liquidateLoanEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        liquidateLoanEvent.chainId,
        liquidateLoanEvent.projectId,
        liquidateLoanEvent.version,
      ],
      references: [project.chainId, project.projectId, project.version],
    }),
  })
);

export const manualBurnEvent = onchainTable("manual_burn_event", (t) => ({
  ...uniqueId(t),
  ...chainId(t),
  ...from(t),
  ...timestamp(t),
  ...txHash(t),
  ...projectId(t),
  ...suckerGroupId(t),
  ...version(t),
  amount: t.bigint().notNull(),
  creditAmount: t.bigint().notNull(),
  erc20Amount: t.bigint().notNull(),
}));

export const manualBurnEventRelations = relations(
  manualBurnEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        manualBurnEvent.projectId,
        manualBurnEvent.chainId,
        manualBurnEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const manualMintTokensEvent = onchainTable(
  "manual_mint_tokens_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    beneficiary: t.hex().notNull(),
    beneficiaryTokenCount: t.bigint().notNull(),
    reservedPercent: t.bigint().notNull(),
    tokenCount: t.bigint().notNull(),
    memo: t.text(),
  })
);

export const manualMintTokensEventRelations = relations(
  manualMintTokensEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        manualMintTokensEvent.projectId,
        manualMintTokensEvent.chainId,
        manualMintTokensEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const addNftTierEvent = onchainTable("add_nft_tier_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  hook: t.hex().notNull(),
  tierId: t.integer().notNull(),
  price: t.bigint().notNull(),
  initialSupply: t.integer().notNull(),
  remainingSupply: t.integer().notNull(),
  category: t.integer().notNull(),
  encodedIpfsUri: t.hex().notNull(),
  resolvedUri: t.text(),
  metadata: t.json(),
}));

export const addNftTierEventRelations = relations(
  addNftTierEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        addNftTierEvent.projectId,
        addNftTierEvent.chainId,
        addNftTierEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
    tier: one(nftTier, {
      fields: [
        addNftTierEvent.tierId,
        addNftTierEvent.chainId,
        addNftTierEvent.hook,
        addNftTierEvent.version,
      ],
      references: [
        nftTier.tierId,
        nftTier.chainId,
        nftTier.hook,
        nftTier.version,
      ],
    }),
  })
);

export const removeNftTierEvent = onchainTable(
  "remove_nft_tier_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    hook: t.hex().notNull(),
    tierId: t.integer().notNull(),
    price: t.bigint(),
    initialSupply: t.integer(),
    remainingSupply: t.integer(),
    category: t.integer(),
    encodedIpfsUri: t.hex(),
    resolvedUri: t.text(),
    metadata: t.json(),
  })
);

export const removeNftTierEventRelations = relations(
  removeNftTierEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        removeNftTierEvent.projectId,
        removeNftTierEvent.chainId,
        removeNftTierEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const mintNftEvent = onchainTable("mint_nft_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  hook: t.hex().notNull(),
  beneficiary: t.hex().notNull(),
  tierId: t.integer().notNull(),
  tokenId: t.bigint().notNull(),
  totalAmountPaid: t.bigint().notNull(),
}));

export const mintNftEventRelations = relations(mintNftEvent, ({ one }) => ({
  project: one(project, {
    fields: [
      mintNftEvent.projectId,
      mintNftEvent.chainId,
      mintNftEvent.version,
    ],
    references: [project.projectId, project.chainId, project.version],
  }),
  tier: one(nftTier, {
    fields: [mintNftEvent.tierId, mintNftEvent.chainId, mintNftEvent.version],
    references: [nftTier.tierId, nftTier.chainId, nftTier.version],
  }),
  nft: one(nft, {
    fields: [mintNftEvent.tokenId, mintNftEvent.chainId, mintNftEvent.version],
    references: [nft.tokenId, nft.chainId, nft.version],
  }),
}));

export const mintTokensEvent = onchainTable("mint_tokens_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  beneficiary: t.hex().notNull(),
  beneficiaryTokenCount: t.bigint().notNull(),
  reservedPercent: t.bigint().notNull(),
  tokenCount: t.bigint().notNull(),
  memo: t.text(),
}));

export const mintTokensEventRelations = relations(
  mintTokensEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        mintTokensEvent.projectId,
        mintTokensEvent.chainId,
        mintTokensEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const nft = onchainTable(
  "nft",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...createdAt(t),
    ...version(t),
    mintTx: t.hex().notNull(),
    hook: t.hex().notNull(),
    tokenId: t.bigint().notNull(),
    owner: t.hex().notNull(),
    category: t.integer().notNull(),
    tokenUri: t.text(),
    metadata: t.json(),
    tierId: t.integer().notNull(),
    customized: t.boolean(),
    customizedAt: t.integer().notNull(),
  }),
  (t) => ({
    tokenIdx: index().on(t.tokenId),
    tierIdx: index().on(t.tierId),
    pk: primaryKey({ columns: [t.chainId, t.hook, t.tokenId, t.version] }),
  })
);

export const nftRelations = relations(nft, ({ one }) => ({
  tier: one(nftTier, {
    fields: [nft.tierId, nft.chainId, nft.hook, nft.version],
    references: [
      nftTier.tierId,
      nftTier.chainId,
      nftTier.hook,
      nftTier.version,
    ],
  }),
  project: one(project, {
    fields: [nft.projectId, nft.chainId, nft.version],
    references: [project.projectId, project.chainId, project.version],
  }),
  hook: one(nftHook, {
    fields: [nft.hook, nft.chainId, nft.version],
    references: [nftHook.address, nftHook.chainId, nftHook.version],
  }),
  participant: one(participant, {
    fields: [nft.owner, nft.chainId, nft.version],
    references: [participant.address, participant.chainId, participant.version],
  }),
  wallet: one(wallet, {
    fields: [nft.owner],
    references: [wallet.address],
  }),
}));

export const nftHook = onchainTable(
  "nft_hook",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...createdAt(t),
    ...version(t),
    address: t.hex().notNull(),
    name: t.text(),
    symbol: t.text(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.address, t.version] }),
  })
);

export const nftHookRelations = relations(nftHook, ({ many, one }) => ({
  nfts: many(nft),
  nftTiers: many(nftTier),
  postingAllowances: many(postingAllowance),
  postingAllowanceEvents: many(configurePostingCriteriaEvent),
  project: one(project, {
    fields: [nftHook.projectId, nftHook.chainId, nftHook.version],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const nftTier = onchainTable(
  "nft_tier",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...version(t),
    ...version(t),
    hook: t.hex().notNull(),
    tierId: t.integer().notNull(),
    price: t.bigint().notNull(),
    allowOwnerMint: t.boolean(),
    encodedIpfsUri: t.hex(),
    resolvedUri: t.text(),
    metadata: t.json(),
    initialSupply: t.integer().notNull(),
    remainingSupply: t.integer().notNull(),
    cannotBeRemoved: t.boolean(),
    transfersPausable: t.boolean(),
    votingUnits: t.bigint(),
    createdAt: t.integer().notNull(),
    category: t.integer().notNull(),
    reserveFrequency: t.integer(),
    reserveBeneficiary: t.hex(),
    svg: t.text(), // only Banny,
  }),
  (t) => ({
    tierIdx: index().on(t.tierId),
    pk: primaryKey({ columns: [t.version, t.chainId, t.hook, t.tierId] }),
  })
);

export const nftTierRelations = relations(nftTier, ({ many, one }) => ({
  nfts: many(nft),
  project: one(project, {
    fields: [nftTier.projectId, nftTier.chainId, nftTier.version],
    references: [project.projectId, project.chainId, project.version],
  }),
  hook: one(nftHook, {
    fields: [nftTier.hook, nftTier.chainId, nftTier.version],
    references: [nftHook.address, nftHook.chainId, nftHook.version],
  }),
}));

export const participant = onchainTable(
  "participant",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...suckerGroupId(t),
    ...createdAt(t),
    ...version(t),
    isRevnet: t.boolean(),
    isHomerun: t.boolean(),
    isSticky: t.boolean(),
    address: t.hex().notNull(),
    volume: t.bigint().notNull().default(BigInt(0)),
    volumeUsd: t.bigint().notNull().default(BigInt(0)),
    lastPaidTimestamp: t.integer().notNull().default(0),
    paymentsCount: t.integer().notNull().default(0),
    balance: t.bigint().notNull().default(BigInt(0)),
    creditBalance: t.bigint().notNull().default(BigInt(0)),
    erc20Balance: t.bigint().notNull().default(BigInt(0)),
  }),
  (t) => ({
    addressIdx: index().on(t.address),
    pk: primaryKey({ columns: [t.version, t.chainId, t.projectId, t.address] }),
  })
);

export const participantRelations = relations(participant, ({ one, many }) => ({
  wallet: one(wallet, {
    fields: [participant.address],
    references: [wallet.address],
  }),
  nfts: many(nft),
  loans: many(loan),
  project: one(project, {
    fields: [participant.projectId, participant.chainId, participant.version],
    references: [project.projectId, project.chainId, project.version],
  }),
  suckerGroup: one(suckerGroup, {
    fields: [participant.suckerGroupId],
    references: [suckerGroup.id],
  }),
}));

export const participantSnapshot = onchainTable(
  "participant_snapshot",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...suckerGroupId(t),
    ...timestamp(t),
    ...version(t),
    block: t.integer().notNull(),
    address: t.hex().notNull(),
    volume: t.bigint().notNull().default(BigInt(0)),
    volumeUsd: t.bigint().notNull().default(BigInt(0)),
    balance: t.bigint().notNull().default(BigInt(0)),
    creditBalance: t.bigint().notNull().default(BigInt(0)),
    erc20Balance: t.bigint().notNull().default(BigInt(0)),
  }),
  (t) => ({
    addressIdx: index().on(t.address),
    pk: primaryKey({
      columns: [t.version, t.chainId, t.projectId, t.address, t.block],
    }),
  })
);

export const payEvent = onchainTable("pay_event", (t) => ({
  ...eventParams(t),
  ...eventToken(t),
  ...projectId(t),
  ...suckerGroupId(t),
  ...version(t),
  distributionFromProjectId: t.integer(),
  beneficiary: t.hex().notNull(),
  amount: t.bigint().notNull(),
  amountUsd: t.bigint().notNull(),
  memo: t.text(),
  feeFromProject: t.integer(), // Int # Indicates payment is a fee from project with this ID
  newlyIssuedTokenCount: t.bigint().notNull(),
  // Who posted, when Croptop made this pay: its Mint caller. The transaction sender can be a relayer.
  poster: t.hex(),
}));

export const payEventRelations = relations(payEvent, ({ one }) => ({
  project: one(project, {
    fields: [payEvent.projectId, payEvent.chainId, payEvent.version],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

// Every fee a terminal processed for a project (JBMultiTerminal ProcessFee), in the token and
// amount the paying project's balance was charged. A held fee (`wasHeld`) left the balance when it
// was held, so processing it later moves none.
export const processFeeEvent = onchainTable(
  "process_fee_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    token: t.hex().notNull(),
    amount: t.bigint().notNull(),
    wasHeld: t.boolean().notNull(),
    // Receives the fee project's tokens. A V6 fee with no beneficiary is added to the fee
    // project's balance instead.
    beneficiary: t.hex().notNull(),
  }),
  (t) => ({
    projectHistoryIdx: index().on(t.chainId, t.projectId, t.version, t.timestamp),
  })
);

export const processFeeEventRelations = relations(processFeeEvent, ({ one }) => ({
  project: one(project, {
    fields: [processFeeEvent.projectId, processFeeEvent.chainId, processFeeEvent.version],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const projectPayer = onchainTable(
  "project_payer",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...suckerGroupId(t),
    ...version(t),
    ...createdAt(t),
    address: t.hex().notNull(),
    owner: t.hex().notNull(),
    deployer: t.hex().notNull(),
    defaultBeneficiary: t.hex().notNull(),
    defaultMemo: t.text().notNull(),
    defaultMetadata: t.hex().notNull(),
    defaultAddToBalance: t.boolean().notNull(),
    paymentsCount: t.integer().notNull().default(0),
    addToBalanceCount: t.integer().notNull().default(0),
    volume: t.bigint().notNull().default(BigInt(0)),
    volumeUsd: t.bigint().notNull().default(BigInt(0)),
    balanceAdded: t.bigint().notNull().default(BigInt(0)),
    balanceAddedUsd: t.bigint().notNull().default(BigInt(0)),
    totalFacilitated: t.bigint().notNull().default(BigInt(0)),
    totalFacilitatedUsd: t.bigint().notNull().default(BigInt(0)),
    lastUsedAt: t.integer(),
  }),
  (t) => ({
    addressIdx: index().on(t.address),
    projectIdx: index().on(t.projectId),
    totalFacilitatedUsdIdx: index().on(t.totalFacilitatedUsd),
    pk: primaryKey({
      columns: [t.version, t.chainId, t.projectId, t.address],
    }),
  })
);

// A V6 project's balance and payment volume in one token, raw in that token's
// decimals. Unlike project.balance, each row has a single unit.
export const projectTokenBalance = onchainTable(
  "project_token_balance",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...version(t),
    token: t.hex().notNull(),
    decimals: t.integer().notNull(),
    // Null when the token does not answer `symbol()`.
    tokenSymbol: t.text(),
    balance: t.bigint().notNull().default(BigInt(0)),
    // The balance in USD (18-dec) at usdRate, the latest rate seen for this
    // token when its balance was read. A V6 project's balanceUsd is their sum.
    balanceUsd: t.bigint().notNull().default(BigInt(0)),
    usdRate: t.bigint(),
    volume: t.bigint().notNull().default(BigInt(0)),
  }),
  (t) => ({
    projectIdx: index().on(t.projectId),
    pk: primaryKey({ columns: [t.chainId, t.projectId, t.version, t.token] }),
  })
);

// A projectTokenBalance row after each block that moved it: one token's
// balance and volume over time, with the USD rate in force at that block.
export const projectTokenBalanceMoment = onchainTable(
  "project_token_balance_moment",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...version(t),
    token: t.hex().notNull(),
    decimals: t.integer().notNull(),
    block: t.integer().notNull(),
    timestamp: t.integer().notNull(),
    balance: t.bigint().notNull(),
    volume: t.bigint().notNull(),
    // USD per ONE whole token at this block, 18-dec. Null where no feed bridges the pair.
    tokenUsdRate: t.bigint(),
  }),
  (t) => ({
    projectIdx: index().on(t.projectId),
    pk: primaryKey({ columns: [t.chainId, t.projectId, t.version, t.token, t.block] }),
  })
);

export const projectTokenBalanceMomentRelations = relations(projectTokenBalanceMoment, ({ one }) => ({
  project: one(project, {
    fields: [
      projectTokenBalanceMoment.projectId,
      projectTokenBalanceMoment.chainId,
      projectTokenBalanceMoment.version,
    ],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const projectTokenBalanceRelations = relations(projectTokenBalance, ({ one }) => ({
  project: one(project, {
    fields: [projectTokenBalance.projectId, projectTokenBalance.chainId, projectTokenBalance.version],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const projectPayerRelations = relations(projectPayer, ({ one }) => ({
  project: one(project, {
    fields: [
      projectPayer.projectId,
      projectPayer.chainId,
      projectPayer.version,
    ],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const permissionHolder = onchainTable(
  "permission_holder",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...version(t),
    account: t.hex().notNull(),
    operator: t.hex().notNull(),
    permissions: t.integer().notNull().array(),
    isRevnetOperator: t.boolean(),
  }),
  (t) => ({
    pk: primaryKey({
      columns: [t.version, t.chainId, t.account, t.projectId, t.operator],
    }),
  })
);

export const permissionHolderRelations = relations(
  permissionHolder,
  ({ one }) => ({
    project: one(project, {
      fields: [
        permissionHolder.chainId,
        permissionHolder.projectId,
        permissionHolder.version,
      ],
      references: [project.chainId, project.projectId, project.version],
    }),
  })
);

export const operatorPermissionsSetEvent = onchainTable(
  "operator_permissions_set_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    account: t.hex().notNull(),
    operator: t.hex().notNull(),
    permissions: t.integer().notNull().array(),
    packed: t.bigint().notNull(),
    isRevnetOperator: t.boolean(),
  })
);

export const operatorPermissionsSetEventRelations = relations(
  operatorPermissionsSetEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        operatorPermissionsSetEvent.projectId,
        operatorPermissionsSetEvent.chainId,
        operatorPermissionsSetEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const project = onchainTable(
  "project",
  (t) => ({
    id: t.text().notNull(), // not a primary key, used for relations
    ...chainId(t),
    ...projectId(t),
    ...createdAt(t),
    ...suckerGroupId(t),
    ...version(t),
    isRevnet: t.boolean(),
    isHomerun: t.boolean(),
    isSticky: t.boolean(),
    handle: t.text(),
    metadataUri: t.text(),
    metadata: t.json(),
    deployer: t.hex().notNull(),
    owner: t.hex().notNull(),
    creator: t.hex().notNull(),
    paymentsCount: t.integer().notNull().default(0),
    redeemCount: t.integer().notNull().default(0),
    // Raw `volume`/`balance` accrue in whatever accounting context is in force
    // at each event, so their units follow SetAccountingContext: a project that
    // switches (say USDC → ETH) carries a cumulative raw number that MIXES
    // 6-dec and 18-dec eras and cannot be valued by any single rate. Use the
    // *Usd twins for anything cross-era; they accrue each delta at its own
    // block's rate, in 18-dec USD, regardless of token decimals.
    volume: t.bigint().notNull().default(BigInt(0)),
    volumeUsd: t.bigint().notNull().default(BigInt(0)),
    redeemVolume: t.bigint().notNull().default(BigInt(0)),
    redeemVolumeUsd: t.bigint().notNull().default(BigInt(0)),
    nftsMintedCount: t.integer().notNull().default(0),
    balance: t.bigint().notNull().default(BigInt(0)),
    // V6: the sum of the project's projectTokenBalance.balanceUsd, each token's
    // store balance at its latest rate (18-dec). V4/V5: flow-accrued, every
    // inflow adds and every outflow subtracts its own at-the-block USD value,
    // a cost-basis figure for volatile tokens.
    balanceUsd: t.bigint().notNull().default(BigInt(0)),
    tokenSupply: t.bigint().notNull().default(BigInt(0)),
    reservedTokenSupply: t.bigint().notNull().default(BigInt(0)),
    trendingScore: t.bigint().notNull().default(BigInt(0)),
    trendingVolume: t.bigint().notNull().default(BigInt(0)),
    trendingVolumeUsd: t.bigint().notNull().default(BigInt(0)),
    trendingPaymentsCount: t.integer().notNull().default(0),
    contributorsCount: t.integer().notNull().default(0),
    createdWithinTrendingWindow: t.boolean(),

    // accountingContext: the last one set
    token: t.hex(),
    tokenSymbol: t.text(),
    decimals: t.integer(),
    currency: t.bigint(),
    // Tokens the project's terminal accepts. Above 1, the raw `balance`,
    // `volume` and `redeemVolume` here, on the sucker group and on their
    // moments add amounts in different tokens and have no single unit; use the
    // *Usd twins, or projectTokenBalances for V6.
    accountingTokenCount: t.integer().notNull().default(0),

    // metadata items, intended for searchability
    coverImageUri: t.text(),
    description: t.text(),
    discord: t.text(),
    domain: t.text(),
    infoUri: t.text(),
    logoUri: t.text(),
    name: t.text(),
    payDisclosure: t.text(),
    projectTagline: t.text(),
    tags: t.text().array(),
    telegram: t.text(),
    tokens: t.text().array(),
    twitter: t.text(),
    farcaster: t.text(),
  }),
  (t) => ({
    projectIdx: index().on(t.projectId),
    pk: primaryKey({ columns: [t.chainId, t.projectId, t.version] }),
  })
);

export const projectRelations = relations(project, ({ many, one }) => ({
  suckerGroup: one(suckerGroup, {
    fields: [project.suckerGroupId],
    references: [suckerGroup.id],
  }),

  participants: many(participant),
  nfts: many(nft),
  nftHooks: many(nftHook),
  postingAllowances: many(postingAllowance),
  postingAllowanceEvents: many(configurePostingCriteriaEvent),
  projectMoments: many(projectMoment),
  projectPayers: many(projectPayer),
  projectTokenBalances: many(projectTokenBalance),
  projectTokenBalanceMoments: many(projectTokenBalanceMoment),
  permissionHolders: many(permissionHolder),

  // events
  activityEvents: many(activityEvent),
  addNftTierEvents: many(addNftTierEvent),
  addToBalanceEvents: many(addToBalanceEvent),
  autoIssueEvents: many(autoIssueEvent),
  borrowLoanEvents: many(borrowLoanEvent),
  bridgeClaimEvents: many(bridgeClaimEvent),
  burnEvents: many(burnEvent),
  buybackPoolEvents: many(buybackPoolEvent),
  buybackPools: many(buybackPool),
  cashOutTokensEvents: many(cashOutTokensEvent),
  deployErc20Events: many(deployErc20Event),
  liquidateLoanEvents: many(liquidateLoanEvent),
  manualBurnEvents: many(manualBurnEvent),
  manualMintTokensEvents: many(manualMintTokensEvent),
  mintNftEvents: many(mintNftEvent),
  mintTokensEvents: many(mintTokensEvent),
  operatorPermissionsSetEvents: many(operatorPermissionsSetEvent),
  payEvents: many(payEvent),
  projectCreateEvents: many(projectCreateEvent),
  projectTransferEvents: many(projectTransferEvent),
  repayLoanEvents: many(repayLoanEvent),
  reallocateLoanEvents: many(reallocateLoanEvent),
  removeNftTierEvents: many(removeNftTierEvent),
  rulesetQueuedEvents: many(rulesetQueuedEvent),
  sendPayoutsEvents: many(sendPayoutsEvent),
  sendPayoutToSplitEvents: many(sendPayoutToSplitEvent),
  sendReservedTokensToSplitEvents: many(sendReservedTokensToSplitEvent),
  sendReservedTokensToSplitsEvents: many(sendReservedTokensToSplitsEvent),
  setUriEvents: many(setUriEvent),
  storeAutoIssuanceAmountEvent: many(storeAutoIssuanceAmountEvent),
  swapEvents: many(swapEvent),
  useAllowanceEvents: many(useAllowanceEvent),
}));

export const projectMoment = onchainTable(
  "project_moment",
  (t) => ({
    ...projectId(t),
    ...chainId(t),
    ...version(t),
    block: t.integer().notNull(),
    timestamp: t.integer().notNull(),
    volume: t.bigint().notNull().default(BigInt(0)),
    volumeUsd: t.bigint().notNull().default(BigInt(0)),
    balance: t.bigint().notNull().default(BigInt(0)),
    trendingScore: t.bigint().notNull().default(BigInt(0)),
  }),
  (t) => ({
    pk: primaryKey({
      columns: [t.version, t.chainId, t.projectId, t.block],
    }),
  })
);

export const projectMomentRelations = relations(projectMoment, ({ one }) => ({
  project: one(project, {
    fields: [
      projectMoment.projectId,
      projectMoment.chainId,
      projectMoment.version,
    ],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const projectCreateEvent = onchainTable("project_create_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
}));

export const projectCreateEventRelations = relations(
  projectCreateEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        projectCreateEvent.projectId,
        projectCreateEvent.chainId,
        projectCreateEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const projectTransferEvent = onchainTable(
  "project_transfer_event",
  (t) => ({
    ...uniqueId(t),
    ...chainId(t),
    ...version(t),
    ...txHash(t),
    ...timestamp(t),
    ...from(t),
    ...logIndex(t),
    ...projectId(t),
    ...suckerGroupId(t),
    previousOwner: t.hex().notNull(),
    owner: t.hex().notNull(),
  })
);

export const projectTransferEventRelations = relations(
  projectTransferEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        projectTransferEvent.projectId,
        projectTransferEvent.chainId,
        projectTransferEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const rulesetQueuedEvent = onchainTable(
  "ruleset_queued_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    rulesetId: t.bigint().notNull(),
    duration: t.bigint().notNull(),
    weight: t.bigint().notNull(),
    weightCutPercent: t.bigint().notNull(),
    approvalHook: t.hex().notNull(),
    metadata: t.bigint().notNull(),
    mustStartAtOrAfter: t.bigint().notNull(),
    cashOutTax: t.integer().notNull(),
    cycleNumber: t.integer().notNull(),
    basedOnId: t.integer().notNull(),
  })
);

export const rulesetQueuedEventRelations = relations(
  rulesetQueuedEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        rulesetQueuedEvent.projectId,
        rulesetQueuedEvent.chainId,
        rulesetQueuedEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const setUriEvent = onchainTable("set_uri_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  uri: t.text().notNull(),
  metadata: t.json(),
}));

export const setUriEventRelations = relations(setUriEvent, ({ one }) => ({
  project: one(project, {
    fields: [setUriEvent.projectId, setUriEvent.chainId, setUriEvent.version],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const repayLoanEvent = onchainTable("repay_loan_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  loanId: t.bigint().notNull(),
  paidOffLoanId: t.bigint().notNull(),
  repayBorrowAmount: t.bigint().notNull(),
  collateralCountToReturn: t.bigint().notNull(),
}));

export const repayLoanEventRelations = relations(repayLoanEvent, ({ one }) => ({
  project: one(project, {
    fields: [
      repayLoanEvent.chainId,
      repayLoanEvent.projectId,
      repayLoanEvent.version,
    ],
    references: [project.chainId, project.projectId, project.version],
  }),
}));

export const reallocateLoanEvent = onchainTable(
  "reallocate_loan_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    loanId: t.bigint().notNull(),
    reallocatedLoanId: t.bigint().notNull(),
    removedCollateralCount: t.bigint().notNull(),
  })
);

export const reallocateLoanEventRelations = relations(
  reallocateLoanEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        reallocateLoanEvent.chainId,
        reallocateLoanEvent.projectId,
        reallocateLoanEvent.version,
      ],
      references: [project.chainId, project.projectId, project.version],
    }),
  })
);

export const sendPayoutsEvent = onchainTable("send_payouts_event", (t) => ({
  ...eventParams(t),
  ...eventToken(t),
  ...projectId(t),
  ...suckerGroupId(t),
  amount: t.bigint().notNull(),
  amountUsd: t.bigint().notNull(),
  amountPaidOut: t.bigint().notNull(),
  amountPaidOutUsd: t.bigint().notNull(),
  netLeftoverPayoutAmount: t.bigint().notNull(),
  fee: t.bigint().notNull(),
  feeUsd: t.bigint().notNull(),
  rulesetId: t.integer().notNull(),
  rulesetCycleNumber: t.integer().notNull(),
}));

export const sendPayoutsEventRelations = relations(
  sendPayoutsEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        sendPayoutsEvent.projectId,
        sendPayoutsEvent.chainId,
        sendPayoutsEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const sendPayoutToSplitEvent = onchainTable(
  "send_payout_to_split_event",
  (t) => ({
    ...eventParams(t),
    ...eventToken(t),
    ...projectId(t),
    ...suckerGroupId(t),
    amount: t.bigint().notNull(),
    netAmount: t.bigint().notNull(),
    amountUsd: t.bigint().notNull(),
    beneficiary: t.hex().notNull(),
    lockedUntil: t.bigint().notNull(),
    percent: t.integer().notNull(),
    preferAddToBalance: t.boolean().notNull(),
    splitProjectId: t.integer().notNull(),
    hook: t.hex().notNull(),
    group: t.bigint().notNull(),
    rulesetId: t.integer().notNull(),
  })
);

export const sendPayoutToSplitEventRelations = relations(
  sendPayoutToSplitEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        sendPayoutToSplitEvent.projectId,
        sendPayoutToSplitEvent.chainId,
        sendPayoutToSplitEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const sendReservedTokensToSplitEvent = onchainTable(
  "send_reserved_tokens_to_split_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    rulesetId: t.integer().notNull(),
    tokenCount: t.bigint().notNull(),
    groupId: t.bigint().notNull(),
    beneficiary: t.hex().notNull(),
    hook: t.hex().notNull(),
    lockedUntil: t.bigint().notNull(),
    percent: t.integer().notNull(),
    preferAddToBalance: t.boolean().notNull(),
    splitProjectId: t.integer().notNull(),
  })
);

export const sendReservedTokensToSplitEventRelations = relations(
  sendReservedTokensToSplitEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        sendReservedTokensToSplitEvent.projectId,
        sendReservedTokensToSplitEvent.chainId,
        sendReservedTokensToSplitEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const sendReservedTokensToSplitsEvent = onchainTable(
  "send_reserved_tokens_to_splits_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    rulesetCycleNumber: t.integer().notNull(),
    rulesetId: t.integer().notNull(),
    tokenCount: t.bigint().notNull(),
    leftoverAmount: t.bigint().notNull(),
    owner: t.hex().notNull(),
  })
);

export const sendReservedTokensToSplitsEventRelations = relations(
  sendReservedTokensToSplitsEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        sendReservedTokensToSplitsEvent.projectId,
        sendReservedTokensToSplitsEvent.chainId,
        sendReservedTokensToSplitsEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

// TODO
// export const stats = onchainTable("stats", (t) => ({
//   chainId: t.integer().notNull().primaryKey(),
//   volume: t.bigint().notNull(),
//   volumeUsd: t.bigint().notNull(),
// }));

export const storeAutoIssuanceAmountEvent = onchainTable(
  "store_auto_issuance_amount_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    stageId: t.bigint().notNull(),
    beneficiary: t.hex().notNull(),
    count: t.bigint().notNull(),
  })
);

export const storeAutoIssuanceAmountEventRelations = relations(
  storeAutoIssuanceAmountEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        storeAutoIssuanceAmountEvent.chainId,
        storeAutoIssuanceAmountEvent.projectId,
        storeAutoIssuanceAmountEvent.version,
      ],
      references: [project.chainId, project.projectId, project.version],
    }),
  })
);

export const _sucker = onchainTable(
  "_sucker",
  (t) => ({
    ...projectId(t),
    ...chainId(t),
    ...version(t),
    address: t.hex().notNull(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.projectId, t.chainId, t.version, t.address] }),
  })
);

export const suckerRelations = relations(_sucker, ({ one }) => ({
  project: one(project, {
    fields: [_sucker.projectId, _sucker.chainId, _sucker.version],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const suckerGroup = onchainTable("sucker_group", (t) => ({
  id: t.text().notNull().primaryKey(),
  ...version(t),
  projects: t.text().array().notNull().default([]),
  addresses: t.hex().array().notNull().default([]),
  createdAt: t.integer().notNull(),

  // stats
  paymentsCount: t.integer().notNull().default(0),
  redeemCount: t.integer().notNull().default(0),
  volume: t.bigint().notNull().default(BigInt(0)),
  volumeUsd: t.bigint().notNull().default(BigInt(0)),
  redeemVolume: t.bigint().notNull().default(BigInt(0)),
  redeemVolumeUsd: t.bigint().notNull().default(BigInt(0)),
  nftsMintedCount: t.integer().notNull().default(0),
  balance: t.bigint().notNull().default(BigInt(0)),
  // Sum of the member projects' USD balances; see project.balanceUsd.
  balanceUsd: t.bigint().notNull().default(BigInt(0)),
  tokenSupply: t.bigint().notNull().default(BigInt(0)),
  reservedTokenSupply: t.bigint().notNull().default(BigInt(0)),
  trendingScore: t.bigint().notNull().default(BigInt(0)),
  trendingVolume: t.bigint().notNull().default(BigInt(0)),
  trendingPaymentsCount: t.integer().notNull().default(0),
  contributorsCount: t.integer().notNull().default(0),
}));

export const suckerGroupRelations = relations(suckerGroup, ({ many }) => ({
  projects: many(project),
  suckerTransactions: many(suckerTransaction),
}));

export const suckerGroupMoment = onchainTable(
  "sucker_group_moment",
  (t) => ({
    ...suckerGroupId(t),
    ...version(t),
    timestamp: t.integer().notNull(),
    paymentsCount: t.integer().notNull().default(0),
    redeemCount: t.integer().notNull().default(0),
    volume: t.bigint().notNull().default(BigInt(0)),
    volumeUsd: t.bigint().notNull().default(BigInt(0)),
    redeemVolume: t.bigint().notNull().default(BigInt(0)),
    redeemVolumeUsd: t.bigint().notNull().default(BigInt(0)),
    nftsMintedCount: t.integer().notNull().default(0),
    balance: t.bigint().notNull().default(BigInt(0)),
    // USD balance at this moment; see project.balanceUsd. Unlike
    // the raw `balance`, this stays meaningful across accounting-context
    // switches and mixed-context groups, so it is the series to chart.
    balanceUsd: t.bigint().notNull().default(BigInt(0)),
    tokenSupply: t.bigint().notNull().default(BigInt(0)),
    reservedTokenSupply: t.bigint().notNull().default(BigInt(0)),
    trendingScore: t.bigint().notNull().default(BigInt(0)),
    trendingVolume: t.bigint().notNull().default(BigInt(0)),
    trendingPaymentsCount: t.integer().notNull().default(0),
    contributorsCount: t.integer().notNull().default(0),
    // USD per ONE whole accounting token at THIS block, 18-dec. `balance` moved here, so the
    // cash-out floor derived from it changed here too — this is the rate to value that change
    // with. Null where no feed bridges the pair.
    accountingTokenUsdRate: t.bigint(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.suckerGroupId, t.version, t.timestamp] }),
    historyIdx: index().on(t.suckerGroupId, t.timestamp),
  })
);

export const suckerTransactionStatus = onchainEnum(
  "sucker_transaction_status",
  ["pending", "claimable", "claimed"]
);

export const suckerTransaction = onchainTable(
  "sucker_transaction",
  (t) => ({
    index: t.integer().notNull(),
    token: t.hex().notNull(),
    ...projectId(t),
    ...chainId(t),
    ...version(t),
    ...suckerGroupId(t),
    ...createdAt(t),
    sucker: t.hex().notNull(),
    peer: t.hex().notNull(),
    peerChainId: t.integer().notNull(),
    beneficiary: t.hex().notNull(),
    projectTokenCount: t.bigint().notNull(),
    terminalTokenAmount: t.bigint().notNull(),
    root: t.hex().notNull(),
    status: suckerTransactionStatus("status"),
  }),
  (t) => ({
    // we may not need all these keys
    pk: primaryKey({
      columns: [t.index, t.token, t.chainId, t.sucker],
    }),
  })
);

export const suckerTransactionRelations = relations(
  suckerTransaction,
  ({ one }) => ({
    suckerGroup: one(suckerGroup, {
      fields: [suckerTransaction.suckerGroupId],
      references: [suckerGroup.id],
    }),
  })
);

// Cross-chain accounting "gossip" sync — a chain pushed a fresh accounting snapshot to its peer
// (AccountingDataSynced, V6 only). The peer accepts it asynchronously (minutes); an app shows
// "Syncing…" while this sent snapshot is newer than the peer's accepted one (read on-chain via
// peerChainContextsOf). chainId is the source chain; peerChainId is the destination.
// NOTE: sourceTimestamp is packed `(block.timestamp << 128) | sequence` — sourceTimestampSeconds is
// the unpacked `sourceTimestamp >> 128` seconds so clients don't have to unpack.
export const accountingSyncEvent = onchainTable("accounting_sync_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  sucker: t.hex().notNull(),
  peerChainId: t.integer().notNull(),
  sourceTimestamp: t.bigint().notNull(),
  sourceTimestampSeconds: t.bigint().notNull(),
}));

export const accountingSyncEventRelations = relations(
  accountingSyncEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        accountingSyncEvent.projectId,
        accountingSyncEvent.chainId,
        accountingSyncEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

// Cross-chain accounting "gossip" — the destination sucker accepted a new inbox tree root
// (NewInboxTreeRoot, V6 only), i.e. a snapshot landed. An app can use the latest one to mark a
// pending sync as received. chainId is the destination (where it landed); peerChainId is the
// source chain the snapshot came from.
export const inboxRootReceivedEvent = onchainTable(
  "inbox_root_received_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    sucker: t.hex().notNull(),
    peerChainId: t.integer().notNull(),
    token: t.hex().notNull(),
    nonce: t.bigint().notNull(),
    root: t.hex().notNull(),
  })
);

export const inboxRootReceivedEventRelations = relations(
  inboxRootReceivedEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        inboxRootReceivedEvent.projectId,
        inboxRootReceivedEvent.chainId,
        inboxRootReceivedEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

// Bridge "sending" step — a move is queued into a sucker's outbox tree (InsertToOutboxTree).
// peerChainId is the destination chain, so a UI can render "sending X to {chain}".
export const bridgeToOutboxEvent = onchainTable("bridge_to_outbox_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  sucker: t.hex().notNull(),
  peer: t.hex().notNull(),
  peerChainId: t.integer().notNull(),
  token: t.hex().notNull(),
  beneficiary: t.hex().notNull(),
  projectTokenCount: t.bigint().notNull(),
  terminalTokenAmount: t.bigint().notNull(),
  index: t.integer().notNull(),
  root: t.hex().notNull(),
  hashed: t.hex().notNull(),
}));

export const bridgeToOutboxEventRelations = relations(
  bridgeToOutboxEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        bridgeToOutboxEvent.projectId,
        bridgeToOutboxEvent.chainId,
        bridgeToOutboxEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

// Bridge "sent" step — the outbox root is shipped to the remote chain (RootToRemote).
// peerChainId is the destination chain, so a UI can render "sent X to {chain}".
export const bridgeToRemoteEvent = onchainTable("bridge_to_remote_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  sucker: t.hex().notNull(),
  peer: t.hex().notNull(),
  peerChainId: t.integer().notNull(),
  token: t.hex().notNull(),
  index: t.integer().notNull(),
  nonce: t.bigint().notNull(),
  root: t.hex().notNull(),
}));

export const bridgeToRemoteEventRelations = relations(
  bridgeToRemoteEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        bridgeToRemoteEvent.projectId,
        bridgeToRemoteEvent.chainId,
        bridgeToRemoteEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const bridgeClaimEvent = onchainTable("bridge_claim_event", (t) => ({
  ...eventParams(t),
  ...projectId(t),
  ...suckerGroupId(t),
  sucker: t.hex().notNull(),
  peerChainId: t.integer().notNull(),
  token: t.hex().notNull(),
  beneficiary: t.hex().notNull(),
  projectTokenCount: t.bigint().notNull(),
  terminalTokenAmount: t.bigint().notNull(),
  index: t.integer().notNull(),
  autoAddedToBalance: t.boolean(),
  metadata: t.hex(),
}));

export const bridgeClaimEventRelations = relations(
  bridgeClaimEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        bridgeClaimEvent.projectId,
        bridgeClaimEvent.chainId,
        bridgeClaimEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const useAllowanceEvent = onchainTable("use_allowance_event", (t) => ({
  ...eventParams(t),
  ...eventToken(t),
  ...projectId(t),
  ...suckerGroupId(t),
  ...version(t),
  amount: t.bigint().notNull(),
  amountPaidOut: t.bigint().notNull(),
  netAmountPaidOut: t.bigint().notNull(),
  beneficiary: t.hex().notNull(),
  feeBeneficiary: t.hex().notNull(),
  memo: t.text(),
  rulesetCycleNumber: t.integer().notNull(),
  rulesetId: t.integer().notNull(),
}));

export const useAllowanceEventRelations = relations(
  useAllowanceEvent,
  ({ one }) => ({
    project: one(project, {
      fields: [
        useAllowanceEvent.projectId,
        useAllowanceEvent.chainId,
        useAllowanceEvent.version,
      ],
      references: [project.projectId, project.chainId, project.version],
    }),
  })
);

export const wallet = onchainTable("wallet", (t) => ({
  address: t.hex().primaryKey(),
  volume: t.bigint().notNull().default(BigInt(0)),
  volumeUsd: t.bigint().notNull().default(BigInt(0)),
  lastPaidTimestamp: t.integer().notNull().default(0),
}));

export const walletRelations = relations(wallet, ({ many }) => ({
  participants: many(participant),
  nfts: many(nft),
}));

export const routerPendingCallStatus = onchainEnum("router_pending_call_status", [
  "queued",
  "retried",
  "settled",
  "refunded",
]);

// The gateway stores only a commitment. Keep the original call, memo and metadata
// so clients can reconstruct a permissionless retry, including after a reindex.
// Resolved rows remain available as history; retainedAmount becomes zero.
export const routerPendingCall = onchainTable(
  "router_pending_call",
  (t) => ({
    ...chainId(t),
    ...version(t),
    gateway: t.hex().notNull(),
    pendingCallId: t.hex().notNull(),
    ...projectId(t),
    sourceProjectId: t.integer().notNull(),
    token: t.hex().notNull(),
    amount: t.bigint().notNull(),
    retainedAmount: t.bigint().notNull(),
    preferAddToBalance: t.boolean().notNull(),
    shouldReturnHeldFees: t.boolean().notNull(),
    beneficiary: t.hex().notNull(),
    refundTo: t.hex().notNull(),
    memo: t.text().notNull(),
    metadata: t.hex().notNull(),
    callCommitment: t.hex().notNull(),
    status: routerPendingCallStatus().notNull(),
    initialErrorHash: t.hex().notNull(),
    latestErrorHash: t.hex().notNull(),
    // Queue's initial failure is not qualified and does not start the streak.
    failureCount: t.integer().notNull(),
    // Includes successful processing and finalization, excluding initial queue.
    attemptCount: t.integer().notNull(),
    // Zero means the first retry is immediately available; null means resolved.
    nextAttemptAt: t.bigint(),
    beneficiaryTokenCount: t.bigint(),
    ...createdAt(t),
    updatedAt: t.integer().notNull(),
    resolvedAt: t.integer(),
    queueTxHash: t.hex().notNull(),
    latestTxHash: t.hex().notNull(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.gateway, t.pendingCallId] }),
    sourceStatusIdx: index().on(t.chainId, t.sourceProjectId, t.version, t.status),
    destinationIdx: index().on(t.chainId, t.projectId, t.version),
  })
);

// Append-only gateway history. Error hashes are the exact emitted failure-class
// fingerprints; the gateway does not emit full revert bytes or forwarded gas.
export const routerPendingCallEvent = onchainTable(
  "router_pending_call_event",
  (t) => ({
    ...eventParams(t),
    gateway: t.hex().notNull(),
    pendingCallId: t.hex().notNull(),
    ...projectId(t),
    sourceProjectId: t.integer().notNull(),
    token: t.hex().notNull(),
    amount: t.bigint().notNull(),
    // Positive on queue, negative on settlement/refund, zero on failed retry.
    retainedAmountDelta: t.bigint().notNull(),
    type: routerPendingCallStatus().notNull(),
    errorHash: t.hex(),
    failureCount: t.integer(),
    nextAttemptAt: t.bigint(),
    beneficiaryTokenCount: t.bigint(),
    blockNumber: t.bigint().notNull(),
  }),
  (t) => ({
    callHistoryIdx: index().on(t.chainId, t.gateway, t.pendingCallId, t.timestamp),
    sourceHistoryIdx: index().on(t.chainId, t.sourceProjectId, t.version, t.timestamp),
  })
);

// Original-token custody per source project. Do not add this to destination
// revenue: settlement and source refunds are separately indexed terminal events.
export const routerRetainedBalance = onchainTable(
  "router_retained_balance",
  (t) => ({
    ...chainId(t),
    ...version(t),
    gateway: t.hex().notNull(),
    sourceProjectId: t.integer().notNull(),
    token: t.hex().notNull(),
    retainedAmount: t.bigint().notNull(),
    pendingCallCount: t.integer().notNull(),
    queuedAmount: t.bigint().notNull(),
    settledAmount: t.bigint().notNull(),
    refundedAmount: t.bigint().notNull(),
    updatedAt: t.integer().notNull(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.gateway, t.sourceProjectId, t.token] }),
    sourceIdx: index().on(t.chainId, t.sourceProjectId, t.version),
  })
);

export const routerPendingCallRelations = relations(routerPendingCall, ({ one, many }) => ({
  sourceProject: one(project, {
    fields: [routerPendingCall.chainId, routerPendingCall.sourceProjectId, routerPendingCall.version],
    references: [project.chainId, project.projectId, project.version],
  }),
  destinationProject: one(project, {
    fields: [routerPendingCall.chainId, routerPendingCall.projectId, routerPendingCall.version],
    references: [project.chainId, project.projectId, project.version],
  }),
  events: many(routerPendingCallEvent),
}));

export const routerPendingCallEventRelations = relations(routerPendingCallEvent, ({ one }) => ({
  pendingCall: one(routerPendingCall, {
    fields: [routerPendingCallEvent.chainId, routerPendingCallEvent.gateway, routerPendingCallEvent.pendingCallId],
    references: [routerPendingCall.chainId, routerPendingCall.gateway, routerPendingCall.pendingCallId],
  }),
}));

// Permit failures are emitted by all indexed router generations. They carry no
// project ID; keep terminal/owner and the complete revert bytes for decoding.
export const routerPermitFailureEvent = onchainTable(
  "router_permit_failure_event",
  (t) => ({
    ...eventParams(t),
    terminal: t.hex().notNull(),
    token: t.hex().notNull(),
    owner: t.hex().notNull(),
    reason: t.hex().notNull(),
    // The library's three-argument event has no caller; that row uses tx.from.
    callerFromEvent: t.boolean().notNull(),
    blockNumber: t.bigint().notNull(),
  }),
  (t) => ({
    ownerHistoryIdx: index().on(t.chainId, t.owner, t.version, t.timestamp),
    terminalHistoryIdx: index().on(t.chainId, t.terminal, t.timestamp),
  })
);

export const stickyEventType = onchainEnum("sticky_event_type", [
  "staked",
  "unstaked",
  "streakStarted",
  "streakEnded",
]);

// A holder's position in a Sticky project, from StickyHook (V6 only). A holder's current
// streak is now - streakStartedAt; their longest is the larger of that and
// longestCompletedStreak, matching StickyHook.longestStreakOf.
export const stickyPosition = onchainTable(
  "sticky_position",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...suckerGroupId(t),
    ...version(t),
    holder: t.hex().notNull(),
    stakedBalance: t.bigint().notNull().default(BigInt(0)),
    // Null while the holder has no active streak.
    streakStartedAt: t.integer(),
    longestCompletedStreak: t.integer().notNull().default(0),
    ...createdAt(t),
    updatedAt: t.integer().notNull(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.version, t.chainId, t.projectId, t.holder] }),
    holderIdx: index().on(t.holder),
    projectBalanceIdx: index().on(t.chainId, t.projectId, t.version, t.stakedBalance),
  })
);

// Append-only StickyHook history. A transfer between holders is an `unstaked` row for the
// sender followed by a `staked` row for the receiver whose payer is the sender.
export const stickyEvent = onchainTable(
  "sticky_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    holder: t.hex().notNull(),
    type: stickyEventType().notNull(),
    // Set on staked and unstaked.
    count: t.bigint(),
    stakedBalance: t.bigint(),
    // Set on staked.
    payer: t.hex(),
    // Set on streakEnded, in seconds.
    duration: t.integer(),
  }),
  (t) => ({
    holderHistoryIdx: index().on(t.chainId, t.projectId, t.version, t.holder, t.timestamp),
    projectHistoryIdx: index().on(t.chainId, t.projectId, t.version, t.timestamp),
  })
);

export const stickySettingType = onchainEnum("sticky_setting_type", [
  "granterSet",
  "trustedSenderSet",
  "orphanedBalanceExcluded",
]);

// Append-only StickyHook settings history (V6 only). SetTrustedSender has no caller, so the
// event columns are composed one by one, as projectTransferEvent does.
export const stickySettingEvent = onchainTable(
  "sticky_setting_event",
  (t) => ({
    ...uniqueId(t),
    ...chainId(t),
    ...version(t),
    ...txHash(t),
    ...timestamp(t),
    ...from(t),
    ...logIndex(t),
    ...projectId(t),
    ...suckerGroupId(t),
    type: stickySettingType().notNull(),
    // granterSet: the granter. trustedSenderSet: the sender.
    account: t.hex(),
    // trustedSenderSet: the holder who trusts or untrusts the sender.
    holder: t.hex(),
    // trustedSenderSet only.
    trusted: t.boolean(),
    // orphanedBalanceExcluded only.
    amount: t.bigint(),
    // Null on trustedSenderSet, whose event has no caller.
    caller: t.hex(),
  }),
  (t) => ({
    projectHistoryIdx: index().on(t.chainId, t.projectId, t.version, t.timestamp),
    holderIdx: index().on(t.chainId, t.projectId, t.version, t.holder),
  })
);

// Each Sticky project's token, from StickyHook's SetToken (V6 only). StickyDistributor names the
// Sticky token in its events, so their rows find the project here.
export const stickyToken = onchainTable(
  "sticky_token",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...suckerGroupId(t),
    ...version(t),
    token: t.hex().notNull(),
    ...createdAt(t),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.version, t.chainId, t.token] }),
    projectIdx: index().on(t.chainId, t.projectId, t.version),
  })
);

// Append-only StickyDistributor funding history (V6 only): rewards sent to one group of a Sticky
// token's holders, in one reward token, for the round the event names. Anyone can fund the default
// group of any address, so only funding of a Sticky token has a row.
export const stickyFundEvent = onchainTable(
  "sticky_fund_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    ...suckerGroupId(t),
    // The Sticky token whose holders share the rewards (the event's `hook`).
    hook: t.hex().notNull(),
    // 0 is everyone holding at the round's snapshot. Any other group is a stake-age window,
    // minWeeks * 1000 + maxWeeks, where maxWeeks 0 means no upper bound.
    groupId: t.bigint().notNull(),
    // The reward token.
    token: t.hex().notNull(),
    round: t.bigint().notNull(),
    // What the distributor accepted, after any transfer fee.
    amount: t.bigint().notNull(),
    blockNumber: t.bigint().notNull(),
  }),
  (t) => ({
    hookHistoryIdx: index().on(t.chainId, t.hook, t.timestamp),
    projectHistoryIdx: index().on(t.chainId, t.projectId, t.version, t.timestamp),
  })
);

export const stickyPositionRelations = relations(stickyPosition, ({ one }) => ({
  project: one(project, {
    fields: [stickyPosition.chainId, stickyPosition.projectId, stickyPosition.version],
    references: [project.chainId, project.projectId, project.version],
  }),
}));

export const stickyEventRelations = relations(stickyEvent, ({ one }) => ({
  project: one(project, {
    fields: [stickyEvent.chainId, stickyEvent.projectId, stickyEvent.version],
    references: [project.chainId, project.projectId, project.version],
  }),
}));

export const stickySettingEventRelations = relations(stickySettingEvent, ({ one }) => ({
  project: one(project, {
    fields: [stickySettingEvent.chainId, stickySettingEvent.projectId, stickySettingEvent.version],
    references: [project.chainId, project.projectId, project.version],
  }),
}));

// Publisher generations remain separate even when they share a hook/category.
const postingAllowanceColumns = (t: PGCB) => ({
  ...chainId(t), ...projectId(t), ...version(t),
  publisher: t.hex().notNull(),
  hook: t.hex().notNull(),
  category: t.integer().notNull(),
  minimumPrice: t.bigint().notNull(),
  minimumTotalSupply: t.bigint().notNull(),
  maximumTotalSupply: t.bigint().notNull(),
  maximumSplitPercent: t.bigint().notNull(),
  allowedAddresses: t.hex().array().notNull(),
});

export const postingAllowance = onchainTable("posting_allowance", (t) => ({
  ...postingAllowanceColumns(t),
  updatedAtBlock: t.bigint().notNull(),
  updatedAt: t.integer().notNull(),
  logIndex: t.integer().notNull(),
  txHash: t.hex().notNull(),
  caller: t.hex().notNull(),
}), (t) => ({
  pk: primaryKey({ columns: [t.chainId, t.publisher, t.hook, t.category, t.version] }),
  hookIdx: index().on(t.chainId, t.hook, t.version),
  projectIdx: index().on(t.chainId, t.projectId, t.version),
}));

export const configurePostingCriteriaEvent = onchainTable("configure_posting_criteria_event", (t) => ({
  ...postingAllowanceColumns(t),
  ...eventParams(t),
  blockNumber: t.bigint().notNull(),
}), (t) => ({
  hookIdx: index().on(t.chainId, t.hook, t.version),
  projectIdx: index().on(t.chainId, t.projectId, t.version),
}));

export const postingAllowanceRelations = relations(postingAllowance, ({ one }) => ({
  collection: one(nftHook, {
    fields: [postingAllowance.hook, postingAllowance.chainId, postingAllowance.version],
    references: [nftHook.address, nftHook.chainId, nftHook.version],
  }),
  project: one(project, {
    fields: [postingAllowance.projectId, postingAllowance.chainId, postingAllowance.version],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const configurePostingCriteriaEventRelations = relations(configurePostingCriteriaEvent, ({ one }) => ({
  collection: one(nftHook, {
    fields: [configurePostingCriteriaEvent.hook, configurePostingCriteriaEvent.chainId, configurePostingCriteriaEvent.version],
    references: [nftHook.address, nftHook.chainId, nftHook.version],
  }),
  project: one(project, {
    fields: [configurePostingCriteriaEvent.projectId, configurePostingCriteriaEvent.chainId, configurePostingCriteriaEvent.version],
    references: [project.projectId, project.chainId, project.version],
  }),
}));

export const stickyTokenRelations = relations(stickyToken, ({ one }) => ({
  project: one(project, {
    fields: [stickyToken.chainId, stickyToken.projectId, stickyToken.version],
    references: [project.chainId, project.projectId, project.version],
  }),
}));

export const stickyFundEventRelations = relations(stickyFundEvent, ({ one }) => ({
  project: one(project, {
    fields: [stickyFundEvent.chainId, stickyFundEvent.projectId, stickyFundEvent.version],
    references: [project.chainId, project.projectId, project.version],
  }),
}));

// ── Defifa 2.0 ──
// Games launched by the @ballkidz/defifa 2.0.0 721 and ERC-1155 deployers. A game is a V6 project
// (gameId == projectId), so its pot, payments and cash-outs come from the project relation. Time-derived
// values (game phase, scorecard state) are not stored: every input they need is. See docs/defifa-indexing.md.

export const defifaGameType = onchainEnum("defifa_game_type", ["erc721", "erc1155"]);

export const defifaGame = onchainTable(
  "defifa_game",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...version(t),
    gameType: defifaGameType().notNull(),
    deployer: t.hex().notNull(),
    hook: t.hex().notNull(),
    governor: t.hex().notNull(),
    // The address whose submissions the governor accepts. The sample DefifaVotingReferee runs attestation voting.
    referee: t.hex().notNull(),
    tokenUriResolver: t.hex().notNull(),
    name: t.text().notNull(),
    symbol: t.text().notNull(),
    tiersCount: t.integer().notNull(),
    // When each phase's ruleset starts, read from JBRulesets at launch. `start` (DefifaDeployer.timesFor) is
    // when scoring is scheduled; every ruleset is must-start-at-or-after, so a late launch shifts them.
    mintStartsAt: t.bigint().notNull(),
    // Null when the game has no refund period.
    refundStartsAt: t.bigint(),
    scoringStartsAt: t.bigint().notNull(),
    mintPeriodDuration: t.integer().notNull(),
    refundPeriodDuration: t.integer().notNull(),
    // DefifaDeployer.safetyParamsOf: NO_CONTEST when participation or ratification falls short.
    minParticipation: t.bigint().notNull(),
    scorecardTimeout: t.bigint().notNull(),
    timelockDuration: t.bigint().notNull(),
    // Set only when the referee is the DefifaVotingReferee.
    attestationStartTime: t.bigint(),
    attestationGracePeriod: t.bigint(),
    // The hook's totalMintCost: paid and reserve mint value net of cash-out burns. Below minParticipation the
    // game is NO_CONTEST once scoring begins. Refreshed on every mint and burn.
    totalMintCost: t.bigint().notNull().default(BigInt(0)),
    scorecardsCount: t.integer().notNull().default(0),
    // The scorecard the referee last submitted to the governor; a new submission replaces it.
    pendingScorecardId: t.bigint(),
    pendingSubmittedAt: t.integer(),
    ratifiedScorecardId: t.bigint(),
    ratifiedAt: t.integer(),
    // [{ tierId, cashOutWeight }] as the hook recorded them at ratification.
    cashOutWeights: t.json(),
    cashOutWeightsSetAt: t.integer(),
    pot: t.bigint(),
    commitmentsFulfilledAt: t.integer(),
    noContestQueuedAt: t.integer(),
    launchedBy: t.hex().notNull(),
    launchTxHash: t.hex().notNull(),
    ...createdAt(t),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.projectId] }),
    hookIdx: index().on(t.chainId, t.hook),
    createdIdx: index().on(t.createdAt),
  })
);

export const defifaScorecard = onchainTable(
  "defifa_scorecard",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    scorecardId: t.bigint().notNull(),
    // [{ tierId, cashOutWeight }].
    tierWeights: t.json().notNull(),
    // Who proposed it: the attester-proposer on the voting referee, else the referee's submission caller.
    proposer: t.hex().notNull(),
    proposedAt: t.integer().notNull(),
    proposalTxHash: t.hex().notNull(),
    // DefifaVotingReferee.quorumOf, frozen at proposal. Null for scorecards submitted by other referees.
    quorum: t.bigint(),
    // Voting referee only: attestations open at attestationsBegin and the grace period ends at gracePeriodEnds.
    attestationsBegin: t.bigint(),
    gracePeriodEnds: t.bigint(),
    attestationWeight: t.bigint().notNull().default(BigInt(0)),
    attestationsCount: t.integer().notNull().default(0),
    forwardedAt: t.integer(),
    submittedAt: t.integer(),
    ratifiedAt: t.integer(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.projectId, t.scorecardId] }),
  })
);

export const defifaAttestation = onchainTable(
  "defifa_attestation",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    scorecardId: t.bigint().notNull(),
    account: t.hex().notNull(),
    // The account's attestation weight on this scorecard; 0 after revocation.
    weight: t.bigint().notNull(),
    attestedAt: t.integer().notNull(),
    revokedAt: t.integer(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.projectId, t.scorecardId, t.account] }),
    accountIdx: index().on(t.account),
  })
);

// Positions an owner holds per tier, for both game types. Rows stay at 0 after a full exit.
export const defifaHolding = onchainTable(
  "defifa_holding",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    ...version(t),
    hook: t.hex().notNull(),
    owner: t.hex().notNull(),
    tierId: t.integer().notNull(),
    count: t.integer().notNull(),
    // ERC-1155 only: positions held under the reserve token ID (tierId + 65536), which cannot be refunded.
    reserveCount: t.integer(),
    updatedAt: t.integer().notNull(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.hook, t.owner, t.tierId] }),
    gameIdx: index().on(t.chainId, t.projectId, t.tierId),
    ownerIdx: index().on(t.owner),
  })
);

// Attestation units delegated to an account per tier (TierDelegateAttestationsChanged).
export const defifaTierDelegate = onchainTable(
  "defifa_tier_delegate",
  (t) => ({
    ...chainId(t),
    ...projectId(t),
    hook: t.hex().notNull(),
    tierId: t.integer().notNull(),
    delegate: t.hex().notNull(),
    attestationUnits: t.bigint().notNull(),
    updatedAt: t.integer().notNull(),
  }),
  (t) => ({
    pk: primaryKey({ columns: [t.chainId, t.hook, t.tierId, t.delegate] }),
    gameIdx: index().on(t.chainId, t.projectId),
  })
);

export const defifaEventType = onchainEnum("defifa_event_type", [
  "launched",
  "minted",
  "reserveMinted",
  "scorecardProposed",
  "scorecardAttested",
  "attestationRevoked",
  "scorecardForwarded",
  "scorecardSubmitted",
  "scorecardRatified",
  "cashOutWeightsSet",
  "commitmentsFulfilled",
  "noContestQueued",
  "feeTokensClaimed",
  "delegateChanged",
]);

// Append-only Defifa 2.0 history. Mint rows repeat the transaction's total contribution per tier, so
// `amount` must not be summed as revenue; terminal payments are the revenue source.
export const defifaEvent = onchainTable(
  "defifa_event",
  (t) => ({
    ...eventParams(t),
    ...projectId(t),
    type: defifaEventType().notNull(),
    // The beneficiary, attester, claimer or delegator.
    account: t.hex(),
    tierId: t.integer(),
    count: t.integer(),
    // Mints: the transaction's total contribution. commitmentsFulfilled: the pot.
    amount: t.bigint(),
    scorecardId: t.bigint(),
    // Attestation weight on scorecardAttested / attestationRevoked.
    weight: t.bigint(),
    defifaTokenAmount: t.bigint(),
    baseProtocolTokenAmount: t.bigint(),
    // delegateChanged: the new delegate.
    delegate: t.hex(),
  }),
  (t) => ({
    gameHistoryIdx: index().on(t.chainId, t.projectId, t.timestamp),
    accountIdx: index().on(t.account),
  })
);

export const defifaGameRelations = relations(defifaGame, ({ one, many }) => ({
  project: one(project, {
    fields: [defifaGame.projectId, defifaGame.chainId, defifaGame.version],
    references: [project.projectId, project.chainId, project.version],
  }),
  nftHook: one(nftHook, {
    fields: [defifaGame.hook, defifaGame.chainId, defifaGame.version],
    references: [nftHook.address, nftHook.chainId, nftHook.version],
  }),
  scorecards: many(defifaScorecard),
  holdings: many(defifaHolding),
  tierDelegates: many(defifaTierDelegate),
  events: many(defifaEvent),
}));

export const defifaScorecardRelations = relations(defifaScorecard, ({ one, many }) => ({
  game: one(defifaGame, {
    fields: [defifaScorecard.chainId, defifaScorecard.projectId],
    references: [defifaGame.chainId, defifaGame.projectId],
  }),
  attestations: many(defifaAttestation),
}));

export const defifaAttestationRelations = relations(defifaAttestation, ({ one }) => ({
  scorecard: one(defifaScorecard, {
    fields: [defifaAttestation.chainId, defifaAttestation.projectId, defifaAttestation.scorecardId],
    references: [defifaScorecard.chainId, defifaScorecard.projectId, defifaScorecard.scorecardId],
  }),
}));

export const defifaHoldingRelations = relations(defifaHolding, ({ one }) => ({
  game: one(defifaGame, {
    fields: [defifaHolding.chainId, defifaHolding.projectId],
    references: [defifaGame.chainId, defifaGame.projectId],
  }),
  tier: one(nftTier, {
    fields: [defifaHolding.tierId, defifaHolding.chainId, defifaHolding.hook, defifaHolding.version],
    references: [nftTier.tierId, nftTier.chainId, nftTier.hook, nftTier.version],
  }),
}));

export const defifaTierDelegateRelations = relations(defifaTierDelegate, ({ one }) => ({
  game: one(defifaGame, {
    fields: [defifaTierDelegate.chainId, defifaTierDelegate.projectId],
    references: [defifaGame.chainId, defifaGame.projectId],
  }),
}));

export const defifaEventRelations = relations(defifaEvent, ({ one }) => ({
  game: one(defifaGame, {
    fields: [defifaEvent.chainId, defifaEvent.projectId],
    references: [defifaGame.chainId, defifaGame.projectId],
  }),
}));
