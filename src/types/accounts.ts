export type AccountType = "LDAP" | "Локальная";

export interface LabelObj {
  text: string;
}

export interface Account {
  id: string;
  labels: LabelObj[];
  type: AccountType;
  login: string;
  password: string | null;
}

export interface AccountDraft {
  id: string;
  labelInput: string;
  type: AccountType;
  login: string;
  password: string;
}
