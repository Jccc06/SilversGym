<script setup>
import { ref } from 'vue'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { useRoute } from 'vue-router'

const auth = getAuth()
const route = useRoute()
const logueado = ref(false)
const admininit = ref(false)
const admin = 'admin@gmail.com'

onAuthStateChanged(auth, (user) => {
  logueado.value = !!user
  admininit.value = user?.email == admin
})
</script>

<template>
  <header v-if="route.name !== 'bank-details'" class="site-header">
    <RouterLink class="brand" to="/">
      <span class="brand-mark">SG</span>
      <span>Silver's Gym</span>
    </RouterLink>

    <nav class="main-nav" aria-label="Main navigation">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/opiniones">Reviews</RouterLink>
      <RouterLink to="/preguntas-frecuentes">FAQ</RouterLink>
      <template v-if="logueado">
        <RouterLink v-if="!admininit" to="/cuotas">Memberships</RouterLink>
        <RouterLink class="nav-cta" to="/tu-cuenta">Your account</RouterLink>
      </template>
      <template v-else>
        <RouterLink to="/iniciar-sesion">Log in</RouterLink>
        <RouterLink class="nav-cta" to="/inscribirse">Sign up</RouterLink>
      </template>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  width: min(1120px, calc(100% - 32px));
  margin: 0 auto;
  padding: 18px 0;
  background: rgba(247, 249, 252, 0.92);
  backdrop-filter: blur(14px);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #111827;
  font-size: 1.05rem;
  font-weight: 800;
}

.brand-mark {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 8px;
  background: #111827;
  color: #f9fafb;
  font-weight: 900;
}

.main-nav {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.main-nav a {
  border-radius: 8px;
  color: #374151;
  font-weight: 700;
  padding: 10px 12px;
}

.main-nav a.router-link-active {
  color: #111827;
  background: #e5e7eb;
}

.main-nav .nav-cta {
  background: #d72638;
  color: #ffffff;
}

.main-nav .nav-cta.router-link-active,
.main-nav .nav-cta:hover {
  background: #b91c2b;
  color: #ffffff;
}

@media (max-width: 760px) {
  .site-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .main-nav {
    justify-content: flex-start;
  }
}
</style>
