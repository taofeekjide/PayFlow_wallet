import { Router } from "express";
import { getWalletByUserId } from "../services/walletService.js";
import { pool } from "../db.js";
import { generateTransactionReceipt } from "../services/receiptService.js";

const router = Router();

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Get current user's wallet.
router.get("/", async (req, res, next) => {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const wallet = await getWalletByUserId(userId);

    if (!wallet) {
      return res.status(404).json({
        message: "Wallet not found.",
      });
    }

    return res.status(200).json({ wallet });
  } catch (error) {
    next(error);
  }
});

// Get user's transaction history.
router.get("/transactions", async (req, res, next) => {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const result = await pool.query(
      `SELECT
          t.id,
          t.reference,
          t.transaction_type,
          t.status,
          t.amount_kobo,
          t.description,
          t.created_at,
          CASE
            WHEN destination_wallet.user_id = $1 THEN 'credit'
            ELSE 'debit'
          END AS direction,
          CASE
            WHEN t.transaction_type = 'funding' THEN 'PayFlow Test Funding'
            WHEN destination_wallet.user_id = $1 THEN sender.full_name
            ELSE recipient.full_name
          END AS counterparty_name,
          CASE
            WHEN t.transaction_type = 'funding' THEN NULL
            WHEN destination_wallet.user_id = $1 THEN sender.email
            ELSE recipient.email
          END AS counterparty_email
       FROM ledger_transactions t
       LEFT JOIN wallets source_wallet
          ON source_wallet.id = t.source_wallet_id
       LEFT JOIN wallets destination_wallet
          ON destination_wallet.id = t.destination_wallet_id
       LEFT JOIN users sender
          ON sender.id = source_wallet.user_id
       LEFT JOIN users recipient
          ON recipient.id = destination_wallet.user_id
       WHERE source_wallet.user_id = $1
          OR destination_wallet.user_id = $1
       ORDER BY t.created_at DESC
       LIMIT 50`,
      [userId],
    );

    const transactions = result.rows.map((row) => ({
      id: row.id,
      reference: row.reference,
      type: row.transaction_type,
      status: row.status,
      amountKobo: row.amount_kobo,
      description: row.description,
      direction: row.direction,
      counterpartyName: row.counterparty_name,
      counterpartyEmail: row.counterparty_email,
      createdAt: row.created_at,
    }));

    return res.status(200).json({ transactions });
  } catch (error) {
    next(error);
  }
});

// Get an individual transaction receipt.
router.get("/transactions/:transactionId", async (req, res, next) => {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const { transactionId } = req.params;

    if (!UUID_REGEX.test(transactionId)) {
      return res.status(400).json({
        message: "Invalid transaction ID.",
      });
    }

    const result = await pool.query(
      `SELECT
          t.id,
          t.reference,
          t.transaction_type,
          t.status,
          t.amount_kobo,
          t.description,
          t.created_at,

          COALESCE(
            destination_wallet.currency,
            source_wallet.currency,
            'NGN'
          ) AS currency,

          CASE
            WHEN t.transaction_type = 'funding'
              THEN 'PayFlow Platform'
            ELSE sender.full_name
          END AS sender_name,

          CASE
            WHEN t.transaction_type = 'funding'
              THEN NULL
            ELSE sender.email
          END AS sender_email,

          recipient.full_name AS recipient_name,
          recipient.email AS recipient_email,

          CASE
            WHEN destination_wallet.user_id = $1
              THEN 'credit'
            ELSE 'debit'
          END AS direction

       FROM ledger_transactions t

       LEFT JOIN wallets source_wallet
          ON source_wallet.id = t.source_wallet_id

       LEFT JOIN wallets destination_wallet
          ON destination_wallet.id = t.destination_wallet_id

       LEFT JOIN users sender
          ON sender.id = source_wallet.user_id

       LEFT JOIN users recipient
          ON recipient.id = destination_wallet.user_id

       WHERE t.id = $2
         AND (
           source_wallet.user_id = $1
           OR destination_wallet.user_id = $1
         )

       LIMIT 1`,
      [userId, transactionId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Transaction not found.",
      });
    }

    const row = result.rows[0];

    const receipt = {
      id: row.id,
      reference: row.reference,
      type: row.transaction_type,
      status: row.status,
      amountKobo: row.amount_kobo,
      currency: row.currency,
      description: row.description,
      direction: row.direction,
      sender: {
        name: row.sender_name,
        email: row.sender_email,
      },
      recipient: {
        name: row.recipient_name,
        email: row.recipient_email,
      },
      createdAt: row.created_at,
    };

    return res.status(200).json({ receipt });
  } catch (error) {
    next(error);
  }
});

router.get("/transactions/:transactionId/pdf", async (req, res, next) => {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Please log in to continue.",
      });
    }

    const { transactionId } = req.params;

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(transactionId)) {
      return res.status(400).json({
        message: "Invalid transaction ID.",
      });
    }

    const result = await pool.query(
      `SELECT
          t.id,
          t.reference,
          t.transaction_type,
          t.status,
          t.amount_kobo,
          t.description,
          t.created_at,

          COALESCE(
            destination_wallet.currency,
            source_wallet.currency,
            'NGN'
          ) AS currency,

          source_wallet.user_id AS sender_user_id,
          sender.full_name AS sender_name,
          sender.email AS sender_email,

          recipient.full_name AS recipient_name,
          recipient.email AS recipient_email,

          destination_wallet.user_id AS recipient_user_id

       FROM ledger_transactions t

       LEFT JOIN wallets source_wallet
         ON source_wallet.id = t.source_wallet_id

       LEFT JOIN wallets destination_wallet
         ON destination_wallet.id = t.destination_wallet_id

       LEFT JOIN users sender
         ON sender.id = source_wallet.user_id

       LEFT JOIN users recipient
         ON recipient.id = destination_wallet.user_id

       WHERE t.id = $1
         AND (
           source_wallet.user_id = $2
           OR destination_wallet.user_id = $2
         )

       LIMIT 1`,
      [transactionId, userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Transaction not found.",
      });
    }

    const row = result.rows[0];

    const receipt = {
      id: row.id,
      reference: row.reference,
      type: row.transaction_type,
      status: row.status,
      amountKobo: row.amount_kobo,
      currency: row.currency,
      description: row.description,
      sender: {
        name: row.sender_name ?? "PayFlow Platform",
        email: row.sender_email ?? null,
      },
      recipient: {
        name: row.recipient_name ?? "PayFlow Platform",
        email: row.recipient_email ?? null,
      },
      createdAt: row.created_at,
    };

    generateTransactionReceipt(res, receipt);
  } catch (error) {
    next(error);
  }
});

export default router;
