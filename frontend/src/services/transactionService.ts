import { apiRequest } from "./api";
import type { Transaction, TransactionReceipt } from "../types/transaction";

const VITE_API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export const transactionService = {
  async getTransactions(): Promise<Transaction[]> {
    const response = await apiRequest<{
      transactions: Transaction[];
    }>("/wallet/transactions");

    return response.transactions;
  },

  async getTransactionReceipt(
    transactionId: string,
  ): Promise<TransactionReceipt> {
    const response = await apiRequest<
      TransactionReceipt | { receipt: TransactionReceipt }
    >(`/wallet/transactions/${transactionId}`);

    return "receipt" in response ? response.receipt : response;
  },

  async downloadReceipt(transactionId: string): Promise<void> {
    const response = await fetch(
      `${VITE_API_URL}/wallet/transactions/${transactionId}/pdf`,
      {
        method: "GET",
        credentials: "include",
      },
    );

    if (!response.ok) {
      const data = await response.json().catch(() => null);

      throw new Error(
        data?.message ?? "Unable to download transaction receipt.",
      );
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `payflow-receipt-${transactionId}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(downloadUrl);
  },
};
