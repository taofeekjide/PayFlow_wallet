import { apiRequest } from "./api.js";

export type SecurityEvent = {
  id: string;
  user_id: string | null;
  user_name?: string | null;
  user_email?: string | null;
  full_name?: string | null;
  email?: string | null;
  event_type: string;
  success: boolean;
  ip_address: string | null;
  user_agent: string | null;
  details: Record<string, unknown>;
  created_at: string;
};

type SecurityEventsResponse = {
  events: SecurityEvent[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type GetSecurityEventsParams = {
  page?: number;
  limit?: number;
  eventType?: string;
  success?: string;
  search?: string;
};

export async function getAdminSecurityEvents(
  params: GetSecurityEventsParams = {},
): Promise<SecurityEventsResponse> {
  const query = new URLSearchParams();

  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.eventType) query.set("eventType", params.eventType);
  if (params.success) query.set("success", params.success);
  if (params.search) query.set("search", params.search);

  return apiRequest<SecurityEventsResponse>(
    `/admin/security-events?${query.toString()}`,
  );
}
