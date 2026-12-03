<template>
  <div v-if="isVisible" class="modal-overlay">
    <div class="modal-content !max-w-[400px]" @click.stop>
      <div class="flex flex-col items-center gap-2 mb-8 text-center">
        <div class="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 mb-2">
          <i class="pi pi-exclamation-triangle text-xl"></i>
        </div>
        <h3 class="!m-0 text-xl font-black uppercase tracking-tight text-white">{{ title }}</h3>
        <p class="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{{ message }}</p>
      </div>

      <div class="modal-actions !mt-0 flex gap-3">
        <button type="button" @click="$emit('cancel')" class="cancel-btn !w-full !m-0">취소</button>
        <button type="button" @click="$emit('confirm')" class="save-btn !bg-rose-500 !shadow-rose-500/20 !w-full !m-0">나가기</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  isVisible: boolean;
  title: string;
  message: string;
}>();

defineEmits<{
  (e: "cancel"): void;
  (e: "confirm"): void;
}>();
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1.5rem;
}

.modal-content {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 1rem;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 2.5rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

.modal-content h3 {
  font-size: 1.5rem;
  font-weight: 800;
  color: white;
  margin-bottom: 2rem;
  letter-spacing: -0.025em;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 2.5rem;
}

.cancel-btn {
  padding: 0.75rem 1.5rem;
  border-radius: 1rem;
  background: #334155;
  color: #f1f5f9;
  font-weight: 700;
  font-size: 0.875rem;
  transition: opacity 0.2s;
  cursor: pointer;
}

.save-btn {
  padding: 0.75rem 2rem;
  border-radius: 1rem;
  background: #6366f1;
  color: white;
  font-weight: 800;
  font-size: 0.875rem;
  box-shadow: 0 10px 15px -3px rgba(99, 102, 241, 0.3);
  transition: all 0.2s;
  cursor: pointer;
}

.save-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 15px 20px -5px rgba(99, 102, 241, 0.4);
}
</style>
