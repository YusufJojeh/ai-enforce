import { USE_MOCK_API } from "@/config/env";
import { auditLog } from "@/lib/mockData";
import type { AuditEntry } from "@/types/domain";
import { apiRequest } from "./apiClient";

export async function getAuditLogs(): Promise<AuditEntry[]> {
  if (USE_MOCK_API) return auditLog.map((entry) => ({ ...entry }));
  const response =
    await apiRequest<Array<Omit<AuditEntry, "at"> & { createdAt: string }>>("/audit-logs");
  return response.map(({ createdAt, ...entry }) => ({
    ...entry,
    at: createdAt,
  }));
}
