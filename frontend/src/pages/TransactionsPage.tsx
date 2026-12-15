import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  Download,
  Eye,
  RefreshCw,
  X,
} from "lucide-react";

import { Button } from "../components/Button";
import { transactionService } from "../services/transactionService";
import type { Transaction, TransactionReceipt } from "../types/transaction";
import { DashboardLayout } from "../layouts/DashboardLayout";

function formatNaira(kobo: string, currency = "NGN") {
  const amount = BigInt(kobo);
  const naira = amount / 100n;
  const fraction = (amount % 100n).toString().padStart(2, "0");

  if (currency === "NGN") {
    return `₦${new Intl.NumberFormat("en-NG").format(naira)}.${fraction}`;
  }

  return `${currency} ${new Intl.NumberFormat("en-NG").format(naira)}.${fraction}`;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedReceipt, setSelectedReceipt] =
    useState<TransactionReceipt | null>(null);

  const [receiptLoading, setReceiptLoading] = useState(false);
  const [receiptError, setReceiptError] = useState("");
  const [downloading, setDownloading] = useState(false);

  async function loadTransactions() {
    try {
      setError("");
      setLoading(true);

      const data = await transactionService.getTransactions();
      setTransactions(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load transactions.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleViewReceipt(transactionId: string) {
    try {
      setReceiptLoading(true);
      setReceiptError("");
      setSelectedReceipt(null);

      const receipt =
        await transactionService.getTransactionReceipt(transactionId);

      setSelectedReceipt(receipt);
    } catch (err) {
      setReceiptError(
        err instanceof Error ? err.message : "Unable to load receipt.",
      );
    } finally {
      setReceiptLoading(false);
    }
  }

  async function handleDownloadReceipt() {
    if (!selectedReceipt) return;

    try {
      setDownloading(true);
      setReceiptError("");

      await transactionService.downloadReceipt(selectedReceipt.id);
    } catch (err) {
      setReceiptError(
        err instanceof Error ? err.message : "Unable to download receipt.",
      );
    } finally {
      setDownloading(false);
    }
  }

  useEffect(() => {
    void loadTransactions();
  }, []);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
            <p className="mt-1 text-sm text-slate-500">
              Review your wallet activity and payment history.
            </p>
          </div>

          <Button
            type="button"
            className="flex items-center gap-2 border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            onClick={loadTransactions}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </Button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center gap-3 p-12 text-sm text-slate-500">
              <Clock3 size={18} className="animate-pulse" />
              Loading transactions...
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <Button className="mt-4" onClick={loadTransactions}>
                Try again
              </Button>
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <Clock3 size={22} />
              </div>

              <h2 className="font-semibold text-slate-900">
                No transactions yet
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Your wallet activity will appear here.
              </p>

              <Link
                to="/dashboard/send"
                className="mt-5 inline-block text-sm font-semibold text-emerald-700"
              >
                Send your first transfer
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {transactions.map((transaction) => {
                const incoming = transaction.direction === "credit";

                return (
                  <div
                    key={transaction.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-5 transition hover:bg-slate-50"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                          incoming
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-orange-50 text-orange-600"
                        }`}
                      >
                        {incoming ? (
                          <ArrowDownLeft size={20} />
                        ) : (
                          <ArrowUpRight size={20} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {transaction.type === "funding"
                            ? "Wallet funding"
                            : incoming
                              ? `Received from ${transaction.counterpartyName}`
                              : `Sent to ${transaction.counterpartyName}`}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(transaction.createdAt)}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-400">
                          Ref: {transaction.reference}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p
                          className={`text-sm font-bold ${
                            incoming ? "text-emerald-600" : "text-slate-900"
                          }`}
                        >
                          {incoming ? "+" : "-"}
                          {formatNaira(transaction.amountKobo)}
                        </p>

                        <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium capitalize text-emerald-700">
                          {transaction.status}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleViewReceipt(transaction.id)}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-purple-200 hover:bg-purple-50 hover:text-emerald-500"
                      >
                        <Eye size={15} />
                        <span className="hidden sm:inline">View Receipt</span>
                        <span className="sm:hidden">Receipt</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Receipt modal */}
        {(receiptLoading || receiptError || selectedReceipt) && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onClick={() => {
              if (!receiptLoading && !downloading) {
                setSelectedReceipt(null);
                setReceiptError("");
              }
            }}
          >
            <div
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Transaction Receipt
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    PayFlow payment confirmation
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedReceipt(null);
                    setReceiptError("");
                  }}
                  disabled={receiptLoading || downloading}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-5">
                {receiptLoading ? (
                  <div className="flex flex-col items-center justify-center py-14">
                    <Clock3
                      size={28}
                      className="animate-pulse text-purple-600"
                    />
                    <p className="mt-3 text-sm text-slate-500">
                      Loading receipt...
                    </p>
                  </div>
                ) : receiptError && !selectedReceipt ? (
                  <div className="py-10 text-center">
                    <p className="text-sm text-red-600">{receiptError}</p>
                    <button
                      type="button"
                      onClick={() => setReceiptError("")}
                      className="mt-4 text-sm font-semibold text-purple-700"
                    >
                      Close
                    </button>
                  </div>
                ) : selectedReceipt ? (
                  <>
                    <div className="rounded-xl bg-purple-50 p-5 text-center">
                      <p className="text-xs font-medium uppercase tracking-wider text-emerald-600">
                        Transaction Amount
                      </p>

                      <h3 className="mt-2 text-3xl font-bold text-emerald-950">
                        {formatNaira(
                          selectedReceipt.amountKobo,
                          selectedReceipt.currency,
                        )}
                      </h3>

                      <span className="mt-3 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">
                        {selectedReceipt.status}
                      </span>
                    </div>

                    <div className="mt-6">
                      <h3 className="mb-3 text-sm font-bold text-slate-900">
                        Transaction Details
                      </h3>

                      <div className="space-y-4">
                        <ReceiptRow
                          label="Reference"
                          value={selectedReceipt.reference}
                        />

                        <ReceiptRow
                          label="Transaction ID"
                          value={selectedReceipt.id}
                        />

                        <ReceiptRow label="Type" value={selectedReceipt.type} />

                        <ReceiptRow
                          label="Date"
                          value={formatDate(selectedReceipt.createdAt)}
                        />

                        <ReceiptRow
                          label="Sender"
                          value={selectedReceipt.sender.name}
                        />

                        <ReceiptRow
                          label="Sender email"
                          value={selectedReceipt.sender.email ?? "N/A"}
                        />

                        <ReceiptRow
                          label="Recipient"
                          value={selectedReceipt.recipient.name}
                        />

                        <ReceiptRow
                          label="Recipient email"
                          value={selectedReceipt.recipient.email ?? "N/A"}
                        />

                        <ReceiptRow
                          label="Description"
                          value={
                            selectedReceipt.description ??
                            "No description provided"
                          }
                        />
                      </div>
                    </div>

                    {receiptError && (
                      <p className="mt-4 text-sm text-red-600">
                        {receiptError}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleDownloadReceipt}
                      disabled={downloading}
                      className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Download size={17} />
                      {downloading
                        ? "Preparing PDF..."
                        : "Download PDF Receipt"}
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="break-all text-right text-sm font-medium capitalize text-slate-900">
        {value}
      </span>
    </div>
  );
}
