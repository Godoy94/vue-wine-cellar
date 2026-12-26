<script setup lang="ts">
defineProps<{
  kind: "loading" | "error" | "empty";
  message: string;
  retryLabel?: string;
}>();

const emit = defineEmits<{ retry: [] }>();
</script>

<template>
  <div class="state-panel" :class="`state-${kind}`" :role="kind === 'error' ? 'alert' : 'status'">
    <div v-if="kind === 'loading'" class="spinner" aria-hidden="true"></div>
    <span v-else class="state-icon" aria-hidden="true">{{ kind === "error" ? "⚠️" : "⭐" }}</span>
    <p>{{ message }}</p>
    <button v-if="kind === 'error'" type="button" class="btn btn-primary" @click="emit('retry')">
      {{ retryLabel ?? "Tentar novamente" }}
    </button>
  </div>
</template>
