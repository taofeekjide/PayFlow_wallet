import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Filter,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import { Link } from "react-router";

import { DashboardLayout } from "../../layouts/DashboardLayout.js";
import {
  getAdminSecurityEvents,
  type SecurityEvent,
} from "../../services/adminSecurityEventsService.js";

const eventOptions = [
  { value: "login.success", label: "Successful login" },
  { value: "login.failed", label: "Failed login" },
  { value: "login.blocked", label: "Blocked login" },
  { value: "logout", label: "Logout" },
  { value: "account.registered", label: "Account registered" },
  {
    value: "verification_code_requested",
    label: "Verification code requested",
  },
  {
    value: "email_verification.success",
    label: "Email verified",
  },
  {
    value: "email_verification.failed",
    label: "Email verification failed",
  },
  {
    value: "password_reset_requested",
    label: "Password reset requested",
  },
  {
    value: "password_reset.success",
    label: "Password reset successful",
  },
  {
    value: "password_reset.failed",
    label: "Password reset failed",
  },
  { value: "session.expired", label: "Session expired" },
  { value: "session.invalidated", label: "Session invalidated" },
  {
    value: "session.validation_failed",
    label: "Session validation failed",
  },
];

function formatEvent(eventType: string) {
  return eventType
    .replace(/[._]/g, " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function eventStyle(eventType: string, success: boolean) {
  if (!success) {
    return "bg-red-50 text-red-700";
  }

  if (
    eventType.includes("login.success") ||
    eventType.includes("verification.success")
  ) {
    return "bg-emerald-50 text-emerald-700";
  }

  if (eventType.includes("session")) {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-blue-50 text-blue-700";
}

function getEventUser(event: SecurityEvent) {
  return event.user_name || event.full_name || "Unknown user";
}

function getEventEmail(event: SecurityEvent) {
  return event.user_email || event.email || "No email available";
}

export default function SecurityEventsPage() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [eventType, setEventType] = useState("");
  const [success, setSuccess] = useState("");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(
    null,
  );

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminSecurityEvents({
        page,
        limit: 10,
        search,
        eventType,
        success,
      });

      setEvents(response.events);
      setTotal(response.pagination.total);
      setTotalPages(Math.max(response.pagination.totalPages, 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load security events.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, eventType, success]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleEventTypeChange(value: string) {
    setEventType(value);
    setPage(1);
  }

  function handleSuccessChange(value: string) {
    setSuccess(value);
    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setEventType("");
    setSuccess("");
    setPage(1);
  }

  const successfulEvents = events.filter((event) => event.success).length;
  const failedEvents = events.filter((event) => !event.success).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        {/* Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-700">
              <ShieldAlert size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Security Events
              </h1>
              <p className="text-sm text-gray-500">
                Monitor authentication activity and security events across
                PayFlow.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadEvents()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total security events</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {total.toLocaleString()}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <Activity size={21} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Successful events on this page
                </p>
                <p className="mt-2 text-2xl font-bold text-emerald-700">
                  {successfulEvents}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 size={21} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Failed events on this page
                </p>
                <p className="mt-2 text-2xl font-bold text-red-700">
                  {failedEvents}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-700">
                <AlertTriangle size={21} />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-800">
            <Filter size={17} />
            Filter security activity
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search user, email, IP or event..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <select
              value={eventType}
              onChange={(event) => handleEventTypeChange(event.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            >
              <option value="">All event types</option>
              {eventOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={success}
              onChange={(event) => handleSuccessChange(event.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            >
              <option value="">All results</option>
              <option value="true">Successful</option>
              <option value="false">Failed</option>
            </select>
          </div>

          {(search || eventType || success) && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 text-sm font-medium text-violet-700 hover:text-violet-900"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Events table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">
              Security activity history
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Authentication, account and session events recorded by PayFlow.
            </p>
          </div>

          {error && (
            <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
              <button
                type="button"
                onClick={() => void loadEvents()}
                className="ml-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Event</th>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Result</th>
                  <th className="px-5 py-3 font-semibold">IP address</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Details
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      Loading security events...
                    </td>
                  </tr>
                ) : events.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center">
                      <ShieldAlert
                        className="mx-auto mb-3 text-gray-300"
                        size={32}
                      />
                      <p className="font-medium text-gray-700">
                        No security events found
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  events.map((event) => (
                    <tr key={event.id} className="transition hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${eventStyle(event.event_type, event.success)}`}
                        >
                          {formatEvent(event.event_type)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {getEventUser(event)}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {getEventEmail(event)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {event.success ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 size={15} />
                            Successful
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                            <XCircle size={15} />
                            Failed
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 font-mono text-xs text-gray-600">
                        {event.ip_address ?? "—"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          {formatDate(event.created_at)}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedEvent(event)}
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              Page {page} of {totalPages} · {total.toLocaleString()} records
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Event details modal */}
        {selectedEvent && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedEvent(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="security-event-modal-title"
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                <div>
                  <h2
                    id="security-event-modal-title"
                    className="text-lg font-bold text-gray-900"
                  >
                    Security event details
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Complete information about this recorded event.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  aria-label="Close details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-5 p-6">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Event
                  </p>

                  <span
                    className={`inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${eventStyle(selectedEvent.event_type, selectedEvent.success)}`}
                  >
                    {formatEvent(selectedEvent.event_type)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">User</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {getEventUser(selectedEvent)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {getEventEmail(selectedEvent)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Result</p>
                    <p
                      className={`mt-1 font-semibold ${selectedEvent.success ? "text-emerald-700" : "text-red-700"}`}
                    >
                      {selectedEvent.success ? "Successful" : "Failed"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Date and time</p>
                    <p className="mt-1 font-medium text-gray-900">
                      {formatDate(selectedEvent.created_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">IP address</p>
                    <p className="mt-1 font-mono text-sm text-gray-800">
                      {selectedEvent.ip_address ?? "Not recorded"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">User ID</p>
                    <p className="mt-1 break-all font-mono text-xs text-gray-800">
                      {selectedEvent.user_id ?? "Not associated with a user"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Event ID</p>
                    <p className="mt-1 break-all font-mono text-xs text-gray-800">
                      {selectedEvent.id}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Event metadata
                  </p>

                  <pre className="overflow-x-auto rounded-xl bg-gray-950 p-4 text-xs leading-6 text-emerald-300">
                    {JSON.stringify(selectedEvent.details ?? {}, null, 2)}
                  </pre>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    User agent
                  </p>

                  <p className="break-all rounded-lg bg-gray-50 p-3 text-xs leading-5 text-gray-600">
                    {selectedEvent.user_agent ?? "Not recorded"}
                  </p>
                </div>
              </div>

              <div className="flex justify-end border-t border-gray-100 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
