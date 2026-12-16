import { apiRequest, VITE_API_URL } from "./api.js";
import type { TransactionStatement } from "../types/statement.js";

type StatementResponse = {
  statement: TransactionStatement;
};

export const statementService = {
  async getStatement(
    startDate: string,
    endDate: string,
  ): Promise<TransactionStatement> {
    const query = new URLSearchParams({
      startDate,
      endDate,
    });

    const response = await apiRequest<StatementResponse>(
      `/wallet/statement?${query.toString()}`,
    );

    return response.statement;
  },

  async downloadStatement(startDate: string, endDate: string): Promise<void> {
    const query = new URLSearchParams({
      startDate,
      endDate,
    });

    const response = await fetch(
      `${VITE_API_URL}/wallet/statement/pdf?${query.toString()}`,
      {
        method: "GET",
        credentials: "include",
      },
    );

    if (!response.ok) {
      const data = await response.json().catch(() => null);

      throw new Error(data?.message ?? "Unable to download your statement.");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `payflow-statement-${startDate}-to-${endDate}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);
  },
};
