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
import { createSecurityEvent } from "./services/securityEventService.js";

declare module "express-session" {
  interface SessionData {
    createdAt?: number;
    lastActivityAt?: number;
    sessionVersion?: number;
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET;
const FRONTEND_URL = process.env.FRONTEND_URL;

if (!SESSION_SECRET) {
  throw new Error("SESSION_SECRET is missing from environment variables.");
}

const IS_PRODUCTION = process.env.NODE_ENV === "production";

if (IS_PRODUCTION && !FRONTEND_URL) {
  throw new Error("FRONTEND_URL is missing from environment variables.");
}

const SESSION_IDLE_TIMEOUT = 1000 * 60 * 30;
const SESSION_ABSOLUTE_TIMEOUT = 1000 * 60 * 60 * 24;

const PgSession = connectPgSimple(session);

if (IS_PRODUCTION) {
  app.set("trust proxy", 1);
}

const allowedOrigins = ["http://localhost:5173", FRONTEND_URL].filter(
  (origin): origin is string => Boolean(origin),
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.use(express.json());

// Render health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "PayFlow API is running",
  });
});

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
      sameSite: IS_PRODUCTION ? "none" : "lax",
      secure: IS_PRODUCTION,
      maxAge: SESSION_IDLE_TIMEOUT,
      path: "/",
    },
  }),
);

async function logSessionEvent(
  req: express.Request,
  eventType: string,
  success: boolean,
  details: Record<string, unknown> = {},
): Promise<void> {
  await createSecurityEvent({
    userId: req.session.userId ?? null,
    eventType,
    success,
    ipAddress: req.ip ?? null,
    userAgent: req.get("user-agent") ?? null,
    details,
  });
}

function destroySession(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
  statusCode: number,
  message: string,
  code?: string,
): void {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie("payment_app.sid", {
      httpOnly: true,
      sameSite: IS_PRODUCTION ? "none" : "lax",
      secure: IS_PRODUCTION,
      path: "/",
    });

    return res.status(statusCode).json({
      message,
      ...(code ? { code } : {}),
    });
  });
}

// Authentication and session security middleware
app.use(async (req, res, next) => {
  const userId = req.session.userId;

  if (!userId) {
    return next();
  }

  const now = Date.now();

  if (!req.session.createdAt) {
    req.session.createdAt = now;
  }

  if (!req.session.lastActivityAt) {
    req.session.lastActivityAt = now;
  }

  if (now - req.session.lastActivityAt > SESSION_IDLE_TIMEOUT) {
    await logSessionEvent(req, "session.expired", false, {
      reason: "idle_timeout",
    });

    return destroySession(
      req,
      res,
      next,
      401,
      "Your session has expired. Please log in again.",
      "SESSION_EXPIRED",
    );
  }

  if (now - req.session.createdAt > SESSION_ABSOLUTE_TIMEOUT) {
    await logSessionEvent(req, "session.expired", false, {
      reason: "absolute_timeout",
    });

    return destroySession(
      req,
      res,
      next,
      401,
      "Your session has expired. Please log in again.",
      "SESSION_EXPIRED",
    );
  }

  try {
    const result = await pool.query(
      "SELECT status, session_version FROM users WHERE id = $1",
      [userId],
    );

    const user = result.rows[0];

    if (!user) {
      await logSessionEvent(req, "session.invalidated", false, {
        reason: "user_not_found",
      });

      return destroySession(
        req,
        res,
        next,
        401,
        "Your session has expired. Please log in again.",
        "SESSION_EXPIRED",
      );
    }

    if (Number(user.session_version) !== req.session.sessionVersion) {
      await logSessionEvent(req, "session.invalidated", false, {
        reason: "session_version_mismatch",
      });

      return destroySession(
        req,
        res,
        next,
        401,
        "Your session has expired. Please log in again.",
        "SESSION_EXPIRED",
      );
    }

    if (user.status !== "active") {
      await logSessionEvent(req, "session.invalidated", false, {
        reason: "account_inactive",
      });

      return destroySession(
        req,
        res,
        next,
        403,
        "Your account is suspended or unavailable.",
      );
    }

    req.session.lastActivityAt = now;

    return next();
  } catch (error) {
    await logSessionEvent(req, "session.validation_failed", false, {
      reason: "database_error",
    });

    return next(error);
  }
});

app.use("/api/auth", authRouter);
app.use("/api/wallet", walletRouter);
app.use("/api/wallet/transfers", transferRouter);
app.use("/api/admin", adminRouter);
app.use("/api/notifications", notificationsRouter);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`PayFlow API is running on port ${PORT}`);
});
