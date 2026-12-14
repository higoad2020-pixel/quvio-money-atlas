# Administration adjustments
- Apply bonuses and penalties through an authenticated, account-admin-only atomic RPC with idempotent submission IDs, so balance, ledger and audit updates cannot diverge or replay.
- Keep adjustment inputs and previews in dedicated modules; investor fixtures remain separate from stored balance adjustments.