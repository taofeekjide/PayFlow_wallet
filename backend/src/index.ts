import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";

import walletRouter from "./routes/wallet.js";
import transferRouter from "./routes/transfer.js";
import adminRouter from "./routes/admin.js";
import notificationsRouter from "./routes/notifications.js";
import authRouter from "./routes/auth.js";
import { pool } from "./db.js";

declare module "express-session" {
  interface SessionData {
    createdAt?: number;
    sessionVersion?: number;
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!SESSION_SECRET) {
  throw new Error("SESSION_SECRET is missing from .env");
}

const IS_PRODUCTION = process.env.NODE_ENV === "production";

const SESSION_IDLE_TIMEOUT = 1000 * 60 * 30; // 30 minutes
const SESSION_ABSOLUTE_TIMEOUT = 1000 * 60 * 60 * 24; // 24 hours

const PgSession = connectPgSimple(session);

if (IS_PRODUCTION) {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

app.use(
  session({
    name: "payment_app.sid",
    store: new PgSession({
      pool,
      createTableIfMissing: true,
    }),
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: IS_PRODUCTION,
      maxAge: SESSION_IDLE_TIMEOUT,
      path: "/",
    },
  }),
);

// Authentication and session security middleware
app.use(async (req, res, next) => {
  const userId = req.session.userId;

  if (!userId) {
    return next();
  }

  const now = Date.now();

  // Record the session's creation time.
  if (!req.session.createdAt) {
    req.session.createdAt = now;
  }

  // Enforce the absolute session lifetime.
  if (now - req.session.createdAt > SESSION_ABSOLUTE_TIMEOUT) {
    return req.session.destroy((error) => {
      if (error) {
        return next(error);
      }

      res.clearCookie("payment_app.sid", {
        httpOnly: true,
        sameSite: "lax",
        secure: IS_PRODUCTION,
        path: "/",
      });

      return res.status(401).json({
        message: "Your session has expired. Please log in again.",
        code: "SESSION_EXPIRED",
      });
    });
  }

  try {
    const result = await pool.query(
      "SELECT status, session_version FROM users WHERE id = $1",
      [userId],
    );

    const user = result.rows[0];

    // Reject sessions created before a password reset or global logout.
    if (!user || Number(user.session_version) !== req.session.sessionVersion) {
      return req.session.destroy((error) => {
        if (error) {
          return next(error);
        }

        res.clearCookie("payment_app.sid", {
          httpOnly: true,
          sameSite: "lax",
          secure: IS_PRODUCTION,
          path: "/",
        });

        return res.status(401).json({
          message: "Your session has expired. Please log in again.",
          code: "SESSION_EXPIRED",
        });
      });
    }

    if (!user || user.status !== "active") {
      return req.session.destroy((error) => {
        if (error) {
          return next(error);
        }

        res.clearCookie("payment_app.sid", {
          httpOnly: true,
          sameSite: "lax",
          secure: IS_PRODUCTION,
          path: "/",
        });

        return res.status(403).json({
          message: "Your account is suspended or unavailable.",
        });
      });
    }

    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRouter);
app.use("/api/wallet", walletRouter);
app.use("/api/wallet/transfers", transferRouter);
app.use("/api/admin", adminRouter);
app.use("/api/notifications", notificationsRouter);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
