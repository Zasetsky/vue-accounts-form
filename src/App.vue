<script setup lang="ts">
import { ref } from "vue";
import { useAccountsStore } from "@/stores/accounts";
import type { AccountDraft, Account } from "@/types/accounts";
import { parseLabelInput } from "@/utils/labels";
import { NButton } from "naive-ui";
import AccountItem from "@/components/AccountItem.vue";

const store = useAccountsStore();

type ErrorBag = {
  labelInput?: string;
  type?: string;
  login?: string;
  password?: string;
};
const drafts = ref<AccountDraft[]>([]);

function genId() {
  return crypto.randomUUID();
}

function hydrateDraftsFromStore() {
  drafts.value = store.accounts.map((a) => ({
    id: a.id,
    labelInput: a.labels.map((x) => x.text).join("; "),
    type: a.type,
    login: a.login,
    password: a.password ?? "",
  }));
}
hydrateDraftsFromStore();

const errors = ref<Record<string, ErrorBag>>({});

function addDraft() {
  const id = genId();
  drafts.value.push({
    id,
    labelInput: "",
    type: "LDAP",
    login: "",
    password: "",
  });
}

function setError(id: string, field: keyof ErrorBag, msg: string | undefined) {
  errors.value[id] = errors.value[id] || {};
  if (msg) errors.value[id][field] = msg;
  else delete errors.value[id][field];
}

function validate(d: AccountDraft): boolean {
  if (d.labelInput && d.labelInput.length > 50) {
    setError(d.id, "labelInput", "Максимум 50 символов");
  } else {
    setError(d.id, "labelInput", undefined);
  }

  if (!d.type) {
    setError(d.id, "type", "Укажите тип");
  } else {
    setError(d.id, "type", undefined);
  }

  if (!d.login) setError(d.id, "login", "Обязательно");
  else if (d.login.length > 100)
    setError(d.id, "login", "Максимум 100 символов");
  else setError(d.id, "login", undefined);

  if (d.type === "Локальная") {
    if (!d.password) setError(d.id, "password", "Обязательно для «Локальная»");
    else if (d.password.length > 100)
      setError(d.id, "password", "Максимум 100 символов");
    else setError(d.id, "password", undefined);
  } else {
    setError(d.id, "password", undefined);
  }

  const bag = errors.value[d.id];
  return !bag || Object.keys(bag).length === 0;
}

function onDraftUpdate(updated: AccountDraft) {
  const idx = drafts.value.findIndex((x) => x.id === updated.id);
  if (idx !== -1) drafts.value[idx] = { ...updated };
}

function toAccount(d: AccountDraft): Account {
  return {
    id: d.id,
    labels: parseLabelInput(d.labelInput),
    type: d.type,
    login: d.login,
    password: d.type === "LDAP" ? null : d.password,
  };
}

function onSave(d: AccountDraft) {
  if (!validate(d)) return;
  store.upsert(toAccount(d));
  hydrateDraftsFromStore();
}

function onDelete(id: string) {
  drafts.value = drafts.value.filter((x) => x.id !== id);
  store.remove(id);
  delete errors.value[id];
}

function onValidate(id: string) {
  const d = drafts.value.find((x) => x.id === id);
  if (d) {
    if (validate(d)) onSave(d);
  }
}
</script>

<template>
  <div class="container">
    <h1 class="title">Учетные записи</h1>
    <n-button type="primary" @click="addDraft">+ Добавить запись</n-button>

    <p class="hint">
      Подсказка для поля «Метка»: введите несколько меток через «;».<br />
      Пример: <code>админ; критично; prod</code> — будет сохранено как массив
      объектов <code>{ text: 'админ' }</code> и т. д.
    </p>

    <div class="list">
      <AccountItem
        v-for="draft in drafts"
        :key="draft.id"
        :draft="draft"
        :errors="errors[draft.id] || {}"
        @update="onDraftUpdate"
        @save="onSave"
        @delete="onDelete"
        @validate="onValidate"
      />
    </div>

    <div v-if="store.accounts.length" class="saved">
      <h2>Сохранённые записи</h2>
      <pre>{{ store.accounts }}</pre>
    </div>
  </div>
</template>

<style scoped>
.container {
  max-width: 900px;
  margin: 24px auto;
  padding: 16px;
}
.title {
  margin-bottom: 12px;
}
.hint {
  margin: 12px 0 24px;
  opacity: 0.8;
}
.list {
  display: grid;
  gap: 12px;
}
.saved {
  margin-top: 24px;
}
</style>
