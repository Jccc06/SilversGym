<script setup>
import { ref } from 'vue'
import { collection, getDocs, getFirestore, query, where } from 'firebase/firestore'
import { getAuth, onAuthStateChanged } from 'firebase/auth'

const auth = getAuth()
const db = getFirestore()
const inscrito = ref(false)

onAuthStateChanged(auth, async (user) => {
  if (user) {
    const refInscripciones = collection(db, 'inscripciones')
    const q = query(refInscripciones, where('usuario', '==', user.uid))
    const snapshot = await getDocs(q)

    inscrito.value = !snapshot.empty
  } else {
    inscrito.value = false
  }
})
</script>

<template>
  <section class="hero">
    <div class="hero-content">
      <p class="eyebrow">Train with energy, consistency and support</p>
      <h1>Silver's Gym</h1>
      <p class="hero-text">
        A place to build strength, improve your health and train with plans made for your pace.
      </p>
      <div class="hero-actions">
        <RouterLink v-if="!inscrito" class="primary-button" to="/inscribirse">Join now</RouterLink>
        <RouterLink v-else class="primary-button" to="/tu-cuenta">View my account</RouterLink>
        <RouterLink class="secondary-button" to="/opiniones">View reviews</RouterLink>
      </div>
    </div>

    <div class="hero-panel" aria-label="Services summary">
      <div>
        <strong>Strength training</strong>
        <span>Full weights and machines area.</span>
      </div>
      <div>
        <strong>Guided classes</strong>
        <span>Routines for every level.</span>
      </div>
      <div>
        <strong>Coaching</strong>
        <span>Support to keep your progress going.</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(280px, 0.75fr);
  gap: 32px;
  align-items: stretch;
}

.hero-content {
  min-height: 460px;
  border-radius: 8px;
  padding: 56px;
  color: #ffffff;
  background:
    linear-gradient(rgba(17, 24, 39, 0.76), rgba(17, 24, 39, 0.78)),
    url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=80');
  background-position: center;
  background-size: cover;
}

.eyebrow {
  color: #fecaca;
  font-size: 0.86rem;
  font-weight: 800;
  letter-spacing: 0;
  margin-bottom: 18px;
  text-transform: uppercase;
}

h1 {
  color: #ffffff;
  font-size: clamp(3rem, 7vw, 6.5rem);
  font-weight: 900;
  line-height: 0.95;
  margin-bottom: 22px;
}

.hero-text {
  max-width: 560px;
  color: #e5e7eb;
  font-size: 1.2rem;
}

.hero-actions {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 32px;
}

.primary-button,
.secondary-button {
  display: inline-flex;
  align-items: center;
  min-height: 46px;
  border-radius: 8px;
  font-weight: 800;
  padding: 12px 18px;
}

.primary-button {
  background: #d72638;
  color: #ffffff;
}

.secondary-button {
  border: 1px solid rgba(255, 255, 255, 0.7);
  color: #ffffff;
}

.hero-panel {
  display: grid;
  gap: 14px;
  align-content: end;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  padding: 24px;
}

.hero-panel div {
  border-left: 4px solid #d72638;
  padding: 14px 0 14px 16px;
}

.hero-panel strong,
.hero-panel span {
  display: block;
}

.hero-panel strong {
  color: #111827;
  font-size: 1.1rem;
  font-weight: 850;
}

.hero-panel span {
  color: #4b5563;
  margin-top: 4px;
}

@media (max-width: 860px) {
  .hero {
    grid-template-columns: 1fr;
  }

  .hero-content {
    min-height: 430px;
    padding: 36px 24px;
  }
}
</style>
