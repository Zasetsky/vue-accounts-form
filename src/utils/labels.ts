import type { LabelObj } from "@/types/accounts";

export function parseLabelInput(input: string): LabelObj[] {
  return input
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((text) => ({ text }));
}
