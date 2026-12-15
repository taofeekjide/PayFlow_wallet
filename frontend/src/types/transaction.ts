export type Transaction = {
  id: string;
  reference: string;
  type: "transfer" | "funding" | "withdrawal" | "reversal";
  status: "posted" | "reversed";
  amountKobo: string;
  description: string | null;
  direction: "credit" | "debit";
  counterpartyName: string;
  counterpartyEmail: string | null;
  createdAt: string;
};

export type TransactionReceipt = {
  id: string;
  reference: string;
  type: "transfer" | "funding" | "withdrawal" | "reversal";
  status: "posted" | "reversed";
  amountKobo: string;
  currency: string;
  description: string | null;
  direction: "credit" | "debit";
  sender: {
    name: string;
    email: string | null;
  };
  recipient: {
    name: string;
    email: string | null;
  };
  createdAt: string;
};
