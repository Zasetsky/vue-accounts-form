<script setup lang="ts">
import type { AccountDraft } from "@/types/accounts";
import { NCard, NInput, NSelect, NButton } from "naive-ui";

const props = defineProps<{
  draft: AccountDraft;
  errors: Record<string, string | undefined>;
}>();

const emit = defineEmits<{
  (e: "update", d: AccountDraft): void;
  (e: "delete", id: string): void;
  (e: "validate", id: string): void;
  (e: "save", d: AccountDraft): void;
}>();

const typeOptions = [
  { label: "LDAP", value: "LDAP" },
  { label: "Локальная", value: "Локальная" },
];

function onField<K extends keyof AccountDraft>(key: K, value: AccountDraft[K]) {
  const next = { ...props.draft, [key]: value };

  if (key === "type" && value === "LDAP") {
    next.password = "";
  }
  emit("update", next);
}

function emitValidate() {
  emit("validate", props.draft.id);
}
</script>

<template>
  <n-card :segmented="true">
    <div class="row">
      <label>Метка</label>
      <n-input
        :value="draft.labelInput"
        :status="errors.labelInput ? 'error' : undefined"
        :maxlength="50"
        placeholder="tag1; tag2; ..."
        @update:value="onField('labelInput', $event)"
        @blur="emitValidate()"
      />
      <small v-if="errors.labelInput" class="err">{{
        errors.labelInput
      }}</small>
    </div>

    <div class="row">
      <label>Тип записи</label>
      <n-select
        :value="draft.type"
        :options="typeOptions"
        :status="errors.type ? 'error' : undefined"
        @update:value="
          (v) => {
            onField('type', v);
            emitValidate();
          }
        "
      />
      <small v-if="errors.type" class="err">{{ errors.type }}</small>
    </div>

    <div class="row">
      <label>Логин</label>
      <n-input
        :value="draft.login"
        :status="errors.login ? 'error' : undefined"
        :maxlength="100"
        placeholder="Введите логин"
        @update:value="onField('login', $event)"
        @blur="emitValidate()"
      />
      <small v-if="errors.login" class="err">{{ errors.login }}</small>
    </div>

    <div class="row" v-if="draft.type === 'Локальная'">
      <label>Пароль</label>
      <n-input
        type="password"
        show-password-on="mousedown"
        :value="draft.password"
        :status="errors.password ? 'error' : undefined"
        :maxlength="100"
        placeholder="Введите пароль"
        @update:value="onField('password', $event)"
        @blur="emitValidate()"
      />
      <small v-if="errors.password" class="err">{{ errors.password }}</small>
    </div>

    <div class="actions">
      <n-button tertiary type="error" @click="$emit('delete', draft.id)"
        >Удалить</n-button
      >
    </div>
  </n-card>
</template>

<style scoped>
.row {
  display: grid;
  grid-template-columns: 160px 1fr;
  align-items: center;
  gap: 12px;
  margin: 8px 0;
}
.err {
  color: #d03050;
}
.actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}
</style>
