export interface WalletBalanceDto {
  wallet_balance: number;
  bonus_balance: number;
  effective_balance: number;
  last_transaction_at: string | null;
}
