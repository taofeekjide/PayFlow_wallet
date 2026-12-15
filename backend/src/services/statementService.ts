import PDFDocument from "pdfkit";
import type { Response } from "express";
import { pool } from "../db.js";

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
  createdAt: string | Date;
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

export async function getTransactionStatement(
  userId: string,
  startDate: string,
  endDate: string,
): Promise<TransactionStatement | null> {
  const walletResult = await pool.query(
    `SELECT id, ledger_account_id, currency
     FROM wallets
     WHERE user_id = $1
     LIMIT 1`,
    [userId],
  );

  if (walletResult.rows.length === 0) {
    return null;
  }

  const wallet = walletResult.rows[0];

  const balancesResult = await pool.query(
    `SELECT
       COALESCE(
         SUM(
           CASE
             WHEN e.entry_type = 'credit' THEN e.amount_kobo
             ELSE -e.amount_kobo
           END
         ) FILTER (
           WHERE t.created_at <
             ($2::date::timestamp AT TIME ZONE 'Africa/Lagos')
         ),
         0
       ) AS opening_balance,

       COALESCE(
         SUM(
           CASE
             WHEN e.entry_type = 'credit' THEN e.amount_kobo
             ELSE -e.amount_kobo
           END
         ) FILTER (
           WHERE t.created_at <
             (($3::date + INTERVAL '1 day')::timestamp
               AT TIME ZONE 'Africa/Lagos')
         ),
         0
       ) AS closing_balance

     FROM ledger_entries e
     INNER JOIN ledger_transactions t
       ON t.id = e.transaction_id

     WHERE e.ledger_account_id = $1`,
    [wallet.ledger_account_id, startDate, endDate],
  );

  const transactionsResult = await pool.query(
    `SELECT
       t.id,
       t.reference,
       t.transaction_type,
       t.status,
       own_entry.amount_kobo,
       own_entry.entry_type AS direction,
       t.description,
       t.created_at,

       CASE
         WHEN own_entry.entry_type = 'credit'
           THEN COALESCE(sender.full_name, 'PayFlow Platform')
         ELSE COALESCE(recipient.full_name, 'PayFlow Platform')
       END AS counterparty_name,

       CASE
         WHEN own_entry.entry_type = 'credit'
           THEN sender.email
         ELSE recipient.email
       END AS counterparty_email

     FROM ledger_transactions t

     INNER JOIN ledger_entries own_entry
       ON own_entry.transaction_id = t.id
       AND own_entry.ledger_account_id = $1

     LEFT JOIN wallets source_wallet
       ON source_wallet.id = t.source_wallet_id

     LEFT JOIN wallets destination_wallet
       ON destination_wallet.id = t.destination_wallet_id

     LEFT JOIN users sender
       ON sender.id = source_wallet.user_id

     LEFT JOIN users recipient
       ON recipient.id = destination_wallet.user_id

     WHERE t.created_at >=
       ($2::date::timestamp AT TIME ZONE 'Africa/Lagos')

       AND t.created_at <
       (($3::date + INTERVAL '1 day')::timestamp
         AT TIME ZONE 'Africa/Lagos')

     ORDER BY t.created_at DESC`,
    [wallet.ledger_account_id, startDate, endDate],
  );

  const transactions: StatementTransaction[] = transactionsResult.rows.map(
    (row) => ({
      id: row.id,
      reference: row.reference,
      type: row.transaction_type,
      status: row.status,
      amountKobo: String(row.amount_kobo),
      direction: row.direction,
      counterpartyName: row.counterparty_name,
      counterpartyEmail: row.counterparty_email,
      description: row.description,
      createdAt: row.created_at,
    }),
  );

  // Totals include posted transactions only.
  const totalReceived = transactions
    .filter(
      (transaction) =>
        transaction.direction === "credit" && transaction.status === "posted",
    )
    .reduce((total, transaction) => total + BigInt(transaction.amountKobo), 0n);

  const totalSent = transactions
    .filter(
      (transaction) =>
        transaction.direction === "debit" && transaction.status === "posted",
    )
    .reduce((total, transaction) => total + BigInt(transaction.amountKobo), 0n);

  const balances = balancesResult.rows[0];

  return {
    currency: wallet.currency,
    startDate,
    endDate,
    openingBalanceKobo: String(balances.opening_balance),
    closingBalanceKobo: String(balances.closing_balance),
    totalReceivedKobo: totalReceived.toString(),
    totalSentKobo: totalSent.toString(),
    transactions,
  };
}

function formatStatementAmount(amountKobo: string, currency: string): string {
  const amount = BigInt(amountKobo);
  const naira = amount / 100n;
  const fraction = (amount % 100n).toString().padStart(2, "0");

  return `${currency} ${naira.toLocaleString("en-NG")}.${fraction}`;
}

export function generateTransactionStatementPdf(
  res: Response,
  statement: TransactionStatement,
): void {
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 45, bottom: 45, left: 45, right: 45 },
    bufferPages: true,
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="payflow-statement-${statement.startDate}-to-${statement.endDate}.pdf"`,
  );

  doc.pipe(res);

  const pageWidth = doc.page.width;
  const contentWidth = pageWidth - 90;

  // Header
  doc
    .font("Helvetica-Bold")
    .fontSize(24)
    .fillColor("#047857")
    .text("PayFlow", 45, 45);

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor("#64748B")
    .text("ACCOUNT STATEMENT", 45, 75);

  doc
    .font("Helvetica-Bold")
    .fontSize(16)
    .fillColor("#111827")
    .text("Transaction Statement", 45, 110);

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor("#64748B")
    .text(`Period: ${statement.startDate} to ${statement.endDate}`, 45, 135);

  // Summary background
  doc
    .save()
    .roundedRect(45, 165, contentWidth, 130, 8)
    .fill("#F5F3FF")
    .restore();

  const summaryRows: [string, string][] = [
    [
      "Opening Balance",
      formatStatementAmount(statement.openingBalanceKobo, statement.currency),
    ],
    [
      "Total Received",
      formatStatementAmount(statement.totalReceivedKobo, statement.currency),
    ],
    [
      "Total Sent",
      formatStatementAmount(statement.totalSentKobo, statement.currency),
    ],
    [
      "Closing Balance",
      formatStatementAmount(statement.closingBalanceKobo, statement.currency),
    ],
  ];

  let summaryY = 180;

  for (const [label, value] of summaryRows) {
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#475569")
      .text(label, 65, summaryY, {
        width: 180,
        lineBreak: false,
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#111827")
      // Start at x = 250, and set width so it ends at the right edge of the box (pageWidth - 65)
      .text(value, 250, summaryY, {
        width: pageWidth - 65 - 250,
        align: "right",
        lineBreak: false,
      });

    summaryY += 27;
  }

  // Transaction history
  let y = 325;

  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor("#111827")
    .text("Transaction History", 45, y);

  y += 25;

  function drawTableHeader() {
    doc.save();

    doc.rect(45, y, contentWidth, 23).fill("#EDE9FE");

    doc.restore();

    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor("#047857")
      .text("Date", 50, y + 7, { width: 90 })
      .text("Description", 145, y + 7, { width: 130 })
      .text("Type", 280, y + 7, { width: 65 })
      .text("Amount", 350, y + 7, {
        width: 150,
        align: "right",
      });

    y += 23;
  }

  drawTableHeader();

  if (statement.transactions.length === 0) {
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#64748B")
      .text("No transactions found for this period.", 50, y + 15);

    y += 40;
  }

  for (const transaction of statement.transactions) {
    if (y > 735) {
      doc.addPage();
      y = 45;
      drawTableHeader();
    }

    const date = new Date(transaction.createdAt).toLocaleDateString("en-NG", {
      timeZone: "Africa/Lagos",
    });

    const description =
      transaction.type === "funding"
        ? "Wallet funding"
        : transaction.counterpartyName;

    const amountPrefix = transaction.direction === "credit" ? "+" : "-";

    const amount = `${amountPrefix}${formatStatementAmount(
      transaction.amountKobo,
      statement.currency,
    )}`;

    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor("#111827")
      .text(date, 50, y + 7, { width: 90 })
      .text(description, 145, y + 7, {
        width: 130,
        height: 25,
        ellipsis: true,
      })
      .text(transaction.type, 280, y + 7, { width: 65 })
      .text(amount, 350, y + 7, {
        width: 150,
        align: "right",
      });

    y += 28;

    doc
      .moveTo(45, y)
      .lineTo(pageWidth - 45, y)
      .strokeColor("#E5E7EB")
      .lineWidth(0.4)
      .stroke();
  }

  // Footer on every page
  const range = doc.bufferedPageRange();

  for (let index = range.start; index < range.start + range.count; index++) {
    doc.switchToPage(index);

    const originalBottomMargin = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;

    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#64748B")
      .text(
        `Generated by PayFlow | Page ${index + 1} of ${range.count}`,
        45,
        doc.page.height - 35,
        {
          width: contentWidth,
          align: "center",
        },
      );

    doc.page.margins.bottom = originalBottomMargin;
  }

  doc.end();
}
