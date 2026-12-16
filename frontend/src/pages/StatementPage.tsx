import { useCallback, useEffect, useState } from "react";
import { statementService } from "../services/statementService.js";
import type {
  TransactionStatement,
  StatementTransaction,
} from "../types/statement.js";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

function getLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatAmount(amountKobo: string, currency = "NGN"): string {
  const amount = Number(amountKobo) / 100;

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getTransactionDescription(transaction: StatementTransaction): string {
  if (transaction.type === "funding") return "Wallet funding";
  if (transaction.description) return transaction.description;

  return transaction.counterpartyName;
}

export default function StatementPage() {
  const today = getLocalDateString(new Date());
  const firstDayOfMonth = getLocalDateString(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );

  const [startDate, setStartDate] = useState(firstDayOfMonth);
  const [endDate, setEndDate] = useState(today);

  const [statement, setStatement] = useState<TransactionStatement | null>(null);

  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [downloadError, setDownloadError] = useState("");

  const loadStatement = useCallback(async () => {
    if (!startDate || !endDate) {
      setError("Please select both dates.");
      return;
    }

    if (startDate > endDate) {
      setError("The start date cannot be after the end date.");
      return;
    }

    const difference =
      (new Date(`${endDate}T00:00:00`).getTime() -
        new Date(`${startDate}T00:00:00`).getTime()) /
      (1000 * 60 * 60 * 24);

    if (difference > 365) {
      setError("The statement period cannot exceed 366 days.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setDownloadError("");

      const result = await statementService.getStatement(startDate, endDate);

      setStatement(result);
    } catch (err) {
      setStatement(null);
      setError(
        err instanceof Error ? err.message : "Unable to load your statement.",
      );
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    void loadStatement();
  }, [loadStatement]);

  async function handleDownload() {
    try {
      setDownloading(true);
      setDownloadError("");

      await statementService.downloadStatement(startDate, endDate);
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : "Unable to download your statement.",
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Account Statement
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View your wallet activity and download your account statement.
          </p>
        </div>

        {/* Date filters */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void loadStatement();
          }}
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
            <div>
              <label
                htmlFor="statement-start-date"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Start date
              </label>
              <input
                id="statement-start-date"
                type="date"
                value={startDate}
                max={endDate || today}
                onChange={(event) => setStartDate(event.target.value)}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            <div>
              <label
                htmlFor="statement-end-date"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                End date
              </label>
              <input
                id="statement-end-date"
                type="date"
                value={endDate}
                min={startDate}
                max={today}
                onChange={(event) => setEndDate(event.target.value)}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Loading..." : "Generate statement"}
            </button>
          </div>
        </form>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && !statement ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
            Loading your account statement...
          </div>
        ) : statement ? (
          <>
            {/* Statement summary */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                label="Opening Balance"
                amount={formatAmount(
                  statement.openingBalanceKobo,
                  statement.currency,
                )}
              />

              <SummaryCard
                label="Total Received"
                amount={formatAmount(
                  statement.totalReceivedKobo,
                  statement.currency,
                )}
                amountColor="text-green-700"
              />

              <SummaryCard
                label="Total Sent"
                amount={formatAmount(
                  statement.totalSentKobo,
                  statement.currency,
                )}
                amountColor="text-red-600"
              />

              <SummaryCard
                label="Closing Balance"
                amount={formatAmount(
                  statement.closingBalanceKobo,
                  statement.currency,
                )}
                amountColor="text-blue-700"
              />
            </div>

            {/* Transactions */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    Transaction History
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    {formatDate(statement.startDate)} –{" "}
                    {formatDate(statement.endDate)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleDownload()}
                  disabled={downloading || loading}
                  className="rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {downloading ? "Preparing PDF..." : "Download Statement PDF"}
                </button>
              </div>

              {downloadError && (
                <div className="border-b border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700">
                  {downloadError}
                </div>
              )}

              {statement.transactions.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="font-medium text-gray-700">
                    No transactions found
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    There are no transactions within the selected date range.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Date
                        </th>
                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Description
                        </th>
                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Type
                        </th>
                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Status
                        </th>
                        <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Amount
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {statement.transactions.map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50">
                          <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                            {formatDate(transaction.createdAt)}
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-sm font-medium text-gray-900">
                              {getTransactionDescription(transaction)}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              {transaction.reference}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm capitalize text-gray-600">
                            {transaction.type}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                transaction.status === "posted"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              {transaction.status}
                            </span>
                          </td>

                          <td
                            className={`whitespace-nowrap px-5 py-4 text-right text-sm font-semibold ${
                              transaction.direction === "credit"
                                ? "text-green-700"
                                : "text-red-600"
                            }`}
                          >
                            {transaction.direction === "credit" ? "+" : "-"}
                            {formatAmount(
                              transaction.amountKobo,
                              statement.currency,
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
                {statement.transactions.length} transaction
                {statement.transactions.length === 1 ? "" : "s"} found
              </div>
            </div>
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
}

function SummaryCard({
  label,
  amount,
  amountColor = "text-gray-900",
}: {
  label: string;
  amount: string;
  amountColor?: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className={`mt-3 text-xl font-bold ${amountColor}`}>{amount}</p>
    </div>
  );
}
