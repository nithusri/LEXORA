// ============================================================
// lib/mock-case-data.ts
// Multi-tenant client-side storage for cases.
// Replaces static data with a localStorage DB isolated by userId.
// ============================================================

import type { CaseDetail } from "./case-types";

// Helper to get the storage key for a specific user
const getStorageKey = (userId: string) => `lexora_cases_${userId}`;

/**
 * Fetch all cases for a specific user from their isolated storage.
 */
export function getAllCasesForUser(userId: string): CaseDetail[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(getStorageKey(userId));
    if (!data) return [];
    return JSON.parse(data) as CaseDetail[];
  } catch (error) {
    console.error("Failed to load user cases", error);
    return [];
  }
}

/**
 * Fetch a specific case for a specific user.
 */
export function getCaseDetailForUser(caseId: string, userId: string): CaseDetail | null {
  const cases = getAllCasesForUser(userId);
  return cases.find((c) => c.id === caseId) || null;
}

/**
 * Save or update a case for a specific user.
 */
export function saveCaseForUser(caseDetail: CaseDetail, userId: string): void {
  if (typeof window === "undefined") return;
  try {
    const cases = getAllCasesForUser(userId);
    const existingIndex = cases.findIndex((c) => c.id === caseDetail.id);

    if (existingIndex >= 0) {
      cases[existingIndex] = caseDetail;
    } else {
      cases.push(caseDetail);
    }

    localStorage.setItem(getStorageKey(userId), JSON.stringify(cases));
  } catch (error) {
    console.error("Failed to save case for user", error);
  }
}

/**
 * Delete a case for a specific user.
 */
export function deleteCaseForUser(caseId: string, userId: string): void {
  if (typeof window === "undefined") return;
  try {
    let cases = getAllCasesForUser(userId);
    cases = cases.filter((c) => c.id !== caseId);
    localStorage.setItem(getStorageKey(userId), JSON.stringify(cases));
  } catch (error) {
    console.error("Failed to delete case for user", error);
  }
}
