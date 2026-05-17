<script setup>
import { computed, ref } from 'vue'
import { useCollection } from 'vuefire'
import { collection, deleteDoc, doc, getFirestore, query, updateDoc, where } from 'firebase/firestore'
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth'
import { useRouter } from 'vue-router'

const auth = getAuth()
const db = getFirestore()
const router = useRouter()
const admin = 'admin@gmail.com'

const logueado = ref(false)
const admininit = ref(false)
const nombreUsuario = ref('')
const emailUsuario = ref('')
const imgUsuario = ref('')
const idUsuario = ref('')
const buscar = ref('')
const mensajeAdmin = ref('')
const planes = ref([
  { valor: 'basico', nombre: 'Basico' },
  { valor: 'premium', nombre: 'Premium' },
  { valor: 'clases', nombre: 'Clases dirigidas' },
])

let inscripciones = useCollection(collection(db, 'inscripciones'))

onAuthStateChanged(auth, (user) => {
  if (user) {
    logueado.value = true
    admininit.value = user.email == admin
    nombreUsuario.value = user.displayName || user.email || 'Usuario'
    emailUsuario.value = user.email || ''
    imgUsuario.value = user.photoURL || ''
    idUsuario.value = user.uid
    mensajeAdmin.value = ''

    if (user.email == admin) {
      inscripciones = useCollection(collection(db, 'inscripciones'))
    } else {
      const refInscripciones = collection(db, 'inscripciones')
      const q = query(refInscripciones, where('usuario', '==', idUsuario.value))
      inscripciones = useCollection(q)
    }
  } else {
    logueado.value = false
    admininit.value = false
    nombreUsuario.value = ''
    emailUsuario.value = ''
    imgUsuario.value = ''
    idUsuario.value = ''
    buscar.value = ''
    mensajeAdmin.value = ''
  }
})

function cerrarSesion() {
  signOut(auth).then(() => {
    router.push({ name: 'home' })
  })
}

async function darDeBaja(item) {
  if (!confirm('Dar de baja a este usuario?')) return

  await deleteDoc(doc(db, 'inscripciones', item.id))
}

async function cambiarPlanAdmin(item) {
  mensajeAdmin.value = ''
  if (!item.plan) return

  await updateDoc(doc(db, 'inscripciones', item.id), {
    plan: item.plan,
  })

  mensajeAdmin.value = 'Cuota actualizada correctamente.'
}

function nombrePlan(valor) {
  const planEncontrado = planes.value.find((item) => item.valor == valor)
  return planEncontrado ? planEncontrado.nombre : 'Sin cuota elegida'
}

const inscripcionesBuscadas = computed(() => {
  const texto = buscar.value.toLowerCase().trim()

  if (!texto) return inscripciones.value

  return inscripciones.value.filter((item) => {
    return (
      (item.nombre || '').toLowerCase().includes(texto) ||
      (item.email || '').toLowerCase().includes(texto) ||
      (item.dni || '').toLowerCase().includes(texto) ||
      (item.telefono || '').toLowerCase().includes(texto) ||
      (item.plan || '').toLowerCase().includes(texto)
    )
  })
})
</script>

<template>
  <section class="account-page">
    <template v-if="logueado">
    <div class="account-card">
      <img v-if="imgUsuario" :src="imgUsuario" alt="Profile photo" class="avatar">
      <div>
        <p>Your account</p>
        <h1>Welcome {{ nombreUsuario }}</h1>
        <span>{{ emailUsuario }}</span>
      </div>

      <dl>
        <div>
          <dt>User ID</dt>
          <dd>{{ idUsuario }}</dd>
        </div>
        <div v-if="!admininit && inscripciones.length > 0">
          <dt>Membership type</dt>
          <dd>{{ nombrePlan(inscripciones[0].plan) }}</dd>
        </div>
      </dl>

      <RouterLink v-if="!admininit && inscripciones.length > 0" class="account-link" to="/cuotas">View memberships</RouterLink>

      <button type="button" @click="cerrarSesion">Log out</button>
    </div>

    <div v-if="admininit" class="account-card admin-card">
      <div>
        <p>Admin</p>
        <h2>Silver's Gym members</h2>
      </div>

      <input
        v-model="buscar"
        class="search-input"
        type="search"
        placeholder="Search by name, email, ID, phone or membership"
      >

      <p v-if="mensajeAdmin" class="success-message">{{ mensajeAdmin }}</p>
      <p v-if="inscripciones.length === 0" class="empty-message">There are no members yet.</p>
      <p v-else-if="inscripcionesBuscadas.length === 0" class="empty-message">No members match that search.</p>

      <ul v-else class="inscriptions-list">
        <li v-for="item in inscripcionesBuscadas" :key="item.id">
          <strong>{{ item.nombre }}</strong>
          <span>{{ item.email }}</span>
          <small>{{ item.telefono }} - {{ nombrePlan(item.plan) }}</small>
          <small>ID: {{ item.dni }}</small>
          <small>Goal: {{ item.objetivo || 'No goal provided' }}</small>
          <select v-model="item.plan" @change="cambiarPlanAdmin(item)">
            <option v-for="plan in planes" :key="plan.valor" :value="plan.valor">
              {{ plan.nombre }}
            </option>
          </select>
          <button class="danger-button" type="button" @click="darDeBaja(item)">Remove member</button>
        </li>
      </ul>
    </div>
    </template>

    <div class="account-card" v-else>
      <p>Your account</p>
      <h1>You are not logged in</h1>
      <RouterLink class="account-link" to="/iniciar-sesion">Log in</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.account-page {
  display: grid;
  place-items: start center;
}

.account-card {
  width: min(720px, 100%);
  display: grid;
  gap: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  padding: 30px;
}

.avatar {
  width: 82px;
  height: 82px;
  border-radius: 50%;
  object-fit: cover;
}

p {
  color: #d72638;
  font-weight: 850;
  text-transform: uppercase;
}

h1 {
  color: #111827;
  font-size: clamp(2rem, 4vw, 3.6rem);
  font-weight: 900;
  line-height: 1.05;
}

h2 {
  color: #111827;
  font-size: clamp(1.8rem, 3vw, 2.6rem);
  font-weight: 900;
  line-height: 1.05;
}

span,
dd {
  color: #4b5563;
}

dl {
  border-top: 1px solid #e5e7eb;
  padding-top: 18px;
}

dt {
  color: #111827;
  font-weight: 850;
}

dd {
  overflow-wrap: anywhere;
}

button,
.account-link {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: fit-content;
  min-height: 46px;
  border: 0;
  border-radius: 8px;
  background: #d72638;
  color: #ffffff;
  cursor: pointer;
  font: inherit;
  font-weight: 850;
  padding: 12px 18px;
}

.plan-form {
  display: grid;
  gap: 10px;
  border-top: 1px solid #e5e7eb;
  padding-top: 18px;
}

label {
  color: #111827;
  font-weight: 850;
}

select,
.search-input {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #111827;
  font: inherit;
  min-height: 46px;
  padding: 10px 12px;
}

select:focus,
.search-input:focus {
  border-color: #d72638;
  outline: 3px solid rgba(215, 38, 56, 0.16);
}

.danger-button {
  background: #111827;
  margin-top: 10px;
}

.admin-card {
  margin-top: 22px;
}

.inscriptions-list {
  display: grid;
  gap: 12px;
  list-style: none;
}

.inscriptions-list li {
  display: grid;
  gap: 4px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
}

.inscriptions-list strong {
  color: #111827;
  font-weight: 850;
}

.inscriptions-list small {
  color: #4b5563;
  overflow-wrap: anywhere;
}

.empty-message {
  border-radius: 8px;
  background: #f3f4f6;
  color: #4b5563;
  padding: 10px 12px;
  text-transform: none;
}

.success-message {
  border-radius: 8px;
  background: #dcfce7;
  color: #166534;
  padding: 10px 12px;
  text-transform: none;
}
</style>
