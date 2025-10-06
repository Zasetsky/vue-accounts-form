import { defineStore } from "pinia";
import type { Account } from "@/types/accounts";

const STORAGE_KEY = "accounts_state_v1";

function loadFromStorage(): Account[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
}

function saveToStorage(accounts: Account[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

export const useAccountsStore = defineStore("accounts", {
  state: () => ({
    accounts: loadFromStorage() as Account[],
  }),
  actions: {
    upsert(account: Account) {
      const idx = this.accounts.findIndex((a) => a.id === account.id);
      if (idx === -1) this.accounts.push({ ...account });
      else this.accounts[idx] = { ...account };
      saveToStorage(this.accounts);
    },

    remove(id: string) {
      this.accounts = this.accounts.filter((a) => a.id !== id);
      saveToStorage(this.accounts);
    },

    clearAll() {
      this.accounts = [];
      saveToStorage(this.accounts);
    },
  },
});
