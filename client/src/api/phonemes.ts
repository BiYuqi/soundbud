import { api } from "./client";
import type { PhonemeListItem, PhonemeDetail } from "../types/api";

export interface PhonemeFilters {
  type?: string;
  subtype?: string;
}

export function getPhonemes(filters?: PhonemeFilters): Promise<{ phonemes: PhonemeListItem[] }> {
  const params = new URLSearchParams();
  if (filters?.type) params.set("type", filters.type);
  if (filters?.subtype) params.set("subtype", filters.subtype);
  const qs = params.toString();
  return api.get(`/phonemes${qs ? `?${qs}` : ""}`);
}

export function getPhoneme(id: number): Promise<{ phoneme: PhonemeDetail }> {
  return api.get(`/phonemes/${id}`);
}
