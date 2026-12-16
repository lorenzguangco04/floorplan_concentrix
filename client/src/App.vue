<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { itemsApi } from './api/items.js';

const items = ref([]);
const loading = ref(true);
const saving = ref(false);
const errorMessage = ref('');
const editingId = ref(null);
const form = reactive({ name: '', description: '' });
const isEditing = computed(() => editingId.value !== null);

async function loadItems() {
  loading.value = true;
  errorMessage.value = '';
  try {
    items.value = await itemsApi.list();
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.name = '';
  form.description = '';
  editingId.value = null;
}

function editItem(item) {
  editingId.value = item._id;
  form.name = item.name;
  form.description = item.description || '';
  errorMessage.value = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function saveItem() {
  saving.value = true;
  errorMessage.value = '';
  const payload = {
    name: form.name.trim(),
    description: form.description.trim()
  };
  try {
    if (isEditing.value) {
      await itemsApi.update(editingId.value, payload);
    } else {
      await itemsApi.create(payload);
    }
    resetForm();
    await loadItems();
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    saving.value = false;
  }
}

async function deleteItem(item) {
  if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) {
    return;
  }
  errorMessage.value = '';
  try {
    await itemsApi.remove(item._id);
    if (editingId.value === item._id) {
      resetForm();
    }
    await loadItems();
  } catch (error) {
    errorMessage.value = error.message;
  }
}

onMounted(loadItems);
</script>

<template>
  <main class="page-shell">
    <header class="topbar">
      <a class="brand" href="/" aria-label="Collection home">
        <span class="brand-mark">C</span>
        <span>Collection</span>
      </a>
      <span class="topbar-note">A simple place to keep things</span>
    </header>

    <section class="intro">
      <p class="eyebrow"><span class="eyebrow-dot"></span> YOUR WORKSPACE</p>
      <h1>Keep good things<br /><span>in one place.</span></h1>
      <p class="intro-copy">A clean little collection for the ideas, links, and things you want to remember.</p>
    </section>

    <section class="content-grid" aria-label="Collection manager">
      <form class="editor-card" @submit.prevent="saveItem">
        <div class="card-heading">
          <div class="heading-icon">{{ isEditing ? '↗' : '+' }}</div>
          <div>
            <p class="card-kicker">{{ isEditing ? 'MAKE IT YOURS' : 'ADD TO YOUR COLLECTION' }}</p>
            <h2>{{ isEditing ? 'Edit an item' : 'Add something' }}</h2>
          </div>
        </div>
        <label for="item-name">Name</label>
        <input
          id="item-name"
          v-model="form.name"
          type="text"
          maxlength="100"
          placeholder="Give it a memorable name"
          required
        />
        <label for="item-description">A little more</label>
        <textarea
          id="item-description"
          v-model="form.description"
          maxlength="500"
          rows="4"
          placeholder="Add a note or description (optional)"
        ></textarea>
        <div class="form-actions">
          <button class="primary-button" type="submit" :disabled="saving">
            {{ saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add to collection' }}
            <span aria-hidden="true">→</span>
          </button>
          <button v-if="isEditing" class="text-button" type="button" @click="resetForm">Cancel</button>
        </div>
      </form>

      <section class="collection-section">
        <div class="list-heading">
          <div>
            <p class="card-kicker">THE GOOD STUFF</p>
            <h2>Your collection <span class="count">{{ items.length }}</span></h2>
          </div>
          <span class="list-decoration" aria-hidden="true">✳</span>
        </div>

        <p v-if="errorMessage" class="notice error-notice" role="alert">{{ errorMessage }}</p>

        <div v-if="loading" class="empty-state">
          <span class="loader" aria-hidden="true"></span>
          <p>Gathering your collection…</p>
        </div>
        <div v-else-if="items.length === 0" class="empty-state">
          <span class="empty-icon" aria-hidden="true">✳</span>
          <h3>It starts with one.</h3>
          <p>Add your first item and it’ll show up here.</p>
        </div>
        <ul v-else class="item-list">
          <li v-for="(item, index) in items" :key="item._id" class="item-card">
            <div class="item-number">{{ String(index + 1).padStart(2, '0') }}</div>
            <div class="item-copy">
              <h3>{{ item.name }}</h3>
              <p v-if="item.description">{{ item.description }}</p>
              <p v-else class="muted-copy">No description yet</p>
            </div>
            <div class="item-actions">
              <button class="icon-button" type="button" :aria-label="`Edit ${item.name}`" @click="editItem(item)">↗</button>
              <button class="icon-button delete-button" type="button" :aria-label="`Delete ${item.name}`" @click="deleteItem(item)">×</button>
            </div>
          </li>
        </ul>
      </section>
    </section>

    <footer class="footer">
      <span>Made for the things worth keeping.</span>
      <span class="footer-sparkle">✳</span>
    </footer>
  </main>
</template>
