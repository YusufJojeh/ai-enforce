import { USE_MOCK_API } from "@/config/env";
import { appeals } from "@/lib/mockData";
import type { Appeal, CreateAppealRequest, OverrideAppealRequest } from "@/types/domain";
import { apiRequest } from "./apiClient";

let mockAppeals = appeals.map((appeal) => ({ ...appeal }));

export async function getAppeals(): Promise<Appeal[]> {
  return USE_MOCK_API
    ? mockAppeals.map((appeal) => ({ ...appeal }))
    : apiRequest<Appeal[]>("/appeals");
}

export async function createAppeal(payload: CreateAppealRequest): Promise<Appeal> {
  if (!USE_MOCK_API) {
    return apiRequest<Appeal>("/appeals", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  const appeal: Appeal = {
    id: `apl_${Date.now()}`,
    ...payload,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  mockAppeals = [appeal, ...mockAppeals];
  return appeal;
}

export async function overrideAppeal(
  appealId: string,
  payload: OverrideAppealRequest,
): Promise<Appeal> {
  if (!USE_MOCK_API) {
    return apiRequest<Appeal>(`/appeals/${encodeURIComponent(appealId)}/override`, {
      method: "POST",
      body: JSON.stringify({
        newResult: payload.newDecision,
        reason: payload.reason,
        actor: payload.actor,
      }),
    });
  }

  const index = mockAppeals.findIndex((appeal) => appeal.id === appealId);
  if (index === -1) throw new Error(`Appeal ${appealId} was not found.`);

  const updated: Appeal = { ...mockAppeals[index], status: "accepted" };
  mockAppeals = mockAppeals.map((appeal) => (appeal.id === appealId ? updated : appeal));
  return updated;
}
