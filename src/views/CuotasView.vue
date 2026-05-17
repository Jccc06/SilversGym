<script setup>
import { ref } from 'vue'
import { useCollection } from 'vuefire'
import { collection, getFirestore, query, where } from 'firebase/firestore'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { useRouter } from 'vue-router'

const auth = getAuth()
const db = getFirestore()
const router = useRouter()
const admin = 'admin@gmail.com'

const logueado = ref(false)
const idUsuario = ref('')
const planNuevo = ref('')
const mensajePlan = ref('')
const planes = ref([
  { valor: 'basico', nombre: 'Basico', precio: '25 euros/mes', texto: 'Acceso a sala y entrenamiento libre.' },
  { valor: 'premium', nombre: 'Premium', precio: '40 euros/mes', texto: 'Sala, seguimiento y ventajas extra.' },
  { valor: 'clases', nombre: 'Clases dirigidas', precio: '35 euros/mes', texto: 'Acceso a clases colectivas del gimnasio.' },
])

let inscripciones = useCollection(collection(db, 'inscripciones'))

onAuthStateChanged(auth, (user) => {
  if (user) {
    if (user.email == admin) {
      router.push({ name: 'account' })
      return
    }

    logueado.value = true
    idUsuario.value = user.uid
    mensajePlan.value = ''

    const refInscripciones = collection(db, 'inscripciones')
    const q = query(refInscripciones, where('usuario', '==', idUsuario.value))
    inscripciones = useCollection(q)
  } else {
    logueado.value = false
    idUsuario.value = ''
    planNuevo.value = ''
    mensajePlan.value = ''
  }
})

function nombrePlan(valor) {
  const planEncontrado = planes.value.find((item) => item.valor == valor)
  return planEncontrado ? planEncontrado.nombre : 'Sin cuota elegida'
}

function cambiarPlan() {
  mensajePlan.value = ''

  if (!planNuevo.value || inscripciones.value.length === 0) return

  if (!confirm('Estas seguro de cambiar la cuota?')) return

  router.push({
    name: 'bank-details',
    query: { plan: planNuevo.value },
  })
}
</script>

<template>
  <section class="fees-page">
    <div class="fees-heading">
      <p>Memberships</p>
      <h1>Change your membership</h1>
      <span v-if="inscripciones.length > 0">
        Your current membership is {{ nombrePlan(inscripciones[0].plan) }}.
      </span>
    </div>

    <form v-if="logueado && inscripciones.length > 0" class="fees-card" @submit.prevent="cambiarPlan">
      <div class="plans-grid">
        <label v-for="item in planes" :key="item.valor" class="plan-option">
          <input v-model="planNuevo" type="radio" name="plan" :value="item.valor" required>
          <strong>{{ item.nombre }}</strong>
          <span>{{ item.precio }}</span>
          <small>{{ item.texto }}</small>
        </label>
      </div>

      <button type="submit">Change membership</button>
      <p v-if="mensajePlan" class="success-message">{{ mensajePlan }}</p>
    </form>

    <div v-else class="fees-card">
      <p class="empty-message">You do not have an active membership to change.</p>
    </div>
  </section>
</template>

<style scoped>
.fees-page {
  display: grid;
  gap: 24px;
}

.fees-heading {
  max-width: 760px;
}

.fees-heading p {
  color: #d72638;
  font-weight: 850;
  text-transform: uppercase;
}

h1 {
  color: #111827;
  font-size: clamp(2.3rem, 5vw, 4.5rem);
  font-weight: 900;
  line-height: 1;
  margin: 8px 0 12px;
}

.fees-heading span {
  color: #4b5563;
  font-size: 1.1rem;
}

.fees-card {
  display: grid;
  gap: 18px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  padding: 28px;
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.plan-option {
  display: grid;
  gap: 8px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  padding: 18px;
}

.plan-option:has(input:checked) {
  border-color: #d72638;
  outline: 3px solid rgba(215, 38, 56, 0.16);
}

.plan-option input {
  width: 18px;
  height: 18px;
}

.plan-option strong {
  color: #111827;
  font-size: 1.2rem;
  font-weight: 850;
}

.plan-option span {
  color: #d72638;
  font-weight: 850;
}

.plan-option small {
  color: #4b5563;
}

button {
  width: fit-content;
  border: 0;
  border-radius: 8px;
  background: #d72638;
  color: #ffffff;
  cursor: pointer;
  font: inherit;
  font-weight: 850;
  min-height: 48px;
  padding: 12px 18px;
}

.success-message {
  border-radius: 8px;
  background: #dcfce7;
  color: #166534;
  font-weight: 700;
  padding: 10px 12px;
}

.empty-message {
  border-radius: 8px;
  background: #f3f4f6;
  color: #4b5563;
  font-weight: 700;
  padding: 10px 12px;
}

@media (max-width: 760px) {
  .plans-grid {
    grid-template-columns: 1fr;
  }

  .fees-card {
    padding: 22px;
  }
}
</style>
