import { pool } from "../db.js";

type SecurityEventInput = {
  userId?: string | null;
  eventType: string;
  success?: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
  details?: Record<string, unknown>;
};

export async function createSecurityEvent(
  input: SecurityEventInput,
): Promise<void> {
  try {
    await pool.query(
      `
        INSERT INTO security_events (
          user_id,
          event_type,
          success,
          ip_address,
          user_agent,
          details
        )
        VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [
        input.userId ?? null,
        input.eventType,
        input.success ?? true,
        input.ipAddress ?? null,
        input.userAgent ?? null,
        JSON.stringify(input.details ?? {}),
      ],
    );
  } catch (error) {
    console.error("Security event logging failed:", error);
  }
}
