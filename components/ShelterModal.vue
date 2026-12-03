<template>
  <div v-if="isVisible" class="modal-overlay">
    <div class="modal-content" @click.stop>
      <h3>
        {{ isEdit ? "대피소 수정" : "신규 대피소 추가" }}
        <span class="block mt-1 text-xs font-mono text-indigo-400 opacity-60">Project ID: {{ shelter.projectId }}</span>
      </h3>

      <form @submit.prevent="$emit('save')">
        <div class="form-group">
          <label>대피소 명</label>
          <input v-model="shelter.name" type="text" required placeholder="Enter shelter name..." />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="form-group transition-all">
            <label>수용인원</label>
            <input v-model.number="shelter.capacity" type="number" min="10" step="10" />
          </div>
          <div class="form-group opacity-40 cursor-not-allowed">
            <label>연결된 도로</label>
            <div class="px-3 py-4 bg-slate-900 border border-slate-700/50 rounded-xl text-[10px] font-mono text-blue-300 overflow-hidden truncate">
              {{ Array.isArray(shelter.linkIds) ? shelter.linkIds.join(', ') : 'No links' }}
            </div>
          </div>
        </div>
        <div class="form-group">
          <label>설명 (Optional)</label>
          <textarea v-model="shelter.description" placeholder="Briefly describe this location..."></textarea>
        </div>
        <div class="modal-actions">
          <button type="button" @click="$emit('close')" class="cancel-btn">CLOSE</button>
          <button type="submit" class="save-btn uppercase tracking-tighter">
            {{ isEdit ? "수정" : "저장" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Shelter } from "~/server/services/lowdb";

defineProps<{
  isVisible: boolean;
  isEdit: boolean;
  shelter: Shelter;
}>();

defineEmits<{
  (e: "close"): void;
  (e: "save"): void;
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
