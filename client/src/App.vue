<script setup>
import { onMounted, reactive, ref } from 'vue';
import { login } from './api/auth.js';
import FloorPlan from './components/FloorPlan.vue';

const SESSION_KEY = 'floorplan-session';
const screen = ref('login');
const selectedSite = ref('');
const selectedFloor = ref('');
const user = ref(null);
const loggingIn = ref(false);
const loginError = ref('');
const credentials = reactive({ username: '', password: '' });

const floors = [
  { value: 'GR', label: 'GR', name: 'Ground Floor' },
  { value: '2FL', label: '2FL', name: 'Second Floor' },
  { value: '3FL', label: '3FL', name: 'Third Floor' },
  { value: '4FL', label: '4FL', name: 'Fourth Floor' }
];

onMounted(() => {
  try {
    const savedSession = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (savedSession?.username) {
      user.value = savedSession;
      screen.value = 'site';
    }
  } catch {
    localStorage.removeItem(SESSION_KEY);
  }
});

async function submitLogin() {
  loggingIn.value = true;
  loginError.value = '';
  try {
    user.value = await login(credentials.username, credentials.password);
    localStorage.setItem(SESSION_KEY, JSON.stringify(user.value));
    credentials.password = '';
    screen.value = 'site';
  } catch (error) {
    loginError.value = error.message;
  } finally {
    loggingIn.value = false;
  }
}

function selectSite(site) {
  selectedSite.value = site;
  selectedFloor.value = '';
  screen.value = 'floor';
}

function selectFloor(floor) {
  selectedFloor.value = floor;
  screen.value = 'plan';
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  user.value = null;
  selectedSite.value = '';
  selectedFloor.value = '';
  credentials.username = '';
  credentials.password = '';
  loginError.value = '';
  screen.value = 'login';
}
</script>

<template>
  <main class="app-shell">
    <section v-if="screen === 'login'" class="login-page">
      <div class="login-card">
        <div class="login-brand">
          <div class="brand-mark">FP</div>
          <div>
            <p>CONVERGYS BAGUIO</p>
            <h1>Floorplan Portal</h1>
          </div>
        </div>

        <form class="login-form" @submit.prevent="submitLogin">
          <label>
            Username
            <input v-model="credentials.username" type="text" autocomplete="username" required :disabled="loggingIn" />
          </label>
          <label>
            Password
            <input v-model="credentials.password" type="password" autocomplete="current-password" required :disabled="loggingIn" />
          </label>
          <p v-if="loginError" class="login-error" role="alert">{{ loginError }}</p>
          <button class="primary-button" type="submit" :disabled="loggingIn">
            {{ loggingIn ? 'Logging in…' : 'Login' }}
          </button>
        </form>
      </div>
    </section>

    <section v-else class="selection-page">
      <header class="app-header">
        <div class="header-brand">
          <div class="brand-mark">FP</div>
          <div>
            <p>CONVERGYS BAGUIO</p>
            <h1 v-if="screen === 'site'">Select a site</h1>
            <h1 v-else-if="screen === 'floor'">Floor selection</h1>
            <h1 v-else>{{ selectedSite }} – {{ selectedFloor }}</h1>
          </div>
        </div>
        <button class="logout-button" type="button" @click="logout">Logout</button>
      </header>

      <template v-if="screen === 'site'">
        <div class="choice-screen">
          <div class="choice-heading">
            <p class="eyebrow">LOCATION</p>
            <h2>Choose a site</h2>
          </div>
          <div class="site-grid">
            <button type="button" class="choice-card" @click="selectSite('Site 1')">
              <span class="choice-number">01</span>
              <strong>Site 1</strong>
              <small>Select location</small>
            </button>
            <button type="button" class="choice-card" @click="selectSite('Site 2')">
              <span class="choice-number">02</span>
              <strong>Site 2</strong>
              <small>Select location</small>
            </button>
          </div>
        </div>
      </template>

      <template v-else-if="screen === 'floor'">
        <div class="choice-screen">
          <div class="choice-heading floor-heading">
            <div>
              <p class="eyebrow">{{ selectedSite }}</p>
              <h2>Select a floor</h2>
            </div>
            <button class="back-button" type="button" @click="screen = 'site'">← Back</button>
          </div>
          <div class="floor-grid">
            <button v-for="floor in floors" :key="floor.value" type="button" class="floor-card" @click="selectFloor(floor.value)">
              <strong>{{ floor.label }}</strong>
              <small>{{ floor.name }}</small>
            </button>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="plan-header">
          <div>
            <p class="eyebrow">{{ selectedSite }}</p>
            <h2>{{ selectedFloor }} Floorplan</h2>
          </div>
          <button class="back-button" type="button" @click="screen = 'floor'">← Back to floors</button>
        </div>
        <div class="plan-container">
          <FloorPlan :floor="selectedFloor" :site="selectedSite" />
        </div>
      </template>
    </section>
  </main>
</template>
