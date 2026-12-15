export type StatementTransaction = {
  id: string;
  reference: string;
  type: string;
  status: string;
  amountKobo: string;
  direction: "credit" | "debit";
  counterpartyName: string;
  counterpartyEmail: string | null;
  description: string | null;
  createdAt: string;
};

export type TransactionStatement = {
  currency: string;
  startDate: string;
  endDate: string;
  openingBalanceKobo: string;
  closingBalanceKobo: string;
  totalReceivedKobo: string;
  totalSentKobo: string;
  transactions: StatementTransaction[];
};
