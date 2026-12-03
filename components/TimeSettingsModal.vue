<template>
  <div v-if="isVisible" class="modal-overlay">
    <div class="modal-content !max-w-[440px]" @click.stop>
      <div class="flex flex-col items-center gap-2 mb-8 text-center">
        <h3 class="!m-0 text-xl font-black uppercase tracking-tight">시나리오 이벤트 설정</h3>
      </div>

      <form @submit.prevent="$emit('save')">
        <div class="form-group">
          <label>설명</label>
          <textarea v-model="settings.description" rows="3" placeholder="Describe the purpose of this simulation..."></textarea>
        </div>
        <div class="space-y-4 p-0 rounded-3xl border border-slate-800/50 mb-8">
          <div class="form-group !mb-0">
            <label>시작 시간</label>
            <input v-model="settings.startTime" type="datetime-local" required />
          </div>
          <div class="form-group !mb-0">
            <label>종료 시간</label>
            <input v-model="settings.endTime" type="datetime-local" required />
          </div>
        </div>
        <div class="modal-actions !mt-0">
          <button type="button" @click="$emit('close')" class="cancel-btn !w-full">취소</button>
          <button type="submit" class="save-btn !w-full">저장</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">

const props = defineProps<{
  isVisible: boolean;
  settings: {
    startTime?: string;
    endTime?: string;
    description: string;
  };
}>();

defineEmits<{
  (e: "close"): void;
  (e: "save"): void;
}>();

watch(
  () => props.isVisible,
  (visible) => {
    if (visible) {
      // Do not set default values - let users explicitly set startTime and endTime
    }
  }
);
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

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 1rem;
  padding: 0.75rem 1rem;
  color: #f1f5f9;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #6366f1;
  box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
}

.form-group input::-webkit-calendar-picker-indicator {
  filter: invert(1);
  cursor: pointer;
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
