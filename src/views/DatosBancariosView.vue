<script setup>
import { ref } from 'vue'
import { useCollection } from 'vuefire'
import { collection, doc, getFirestore, query, updateDoc, where } from 'firebase/firestore'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { useRoute, useRouter } from 'vue-router'

const auth = getAuth()
const db = getFirestore()
const route = useRoute()
const router = useRouter()

const logueado = ref(false)
const idUsuario = ref('')
const titular = ref('')
const iban = ref('')
const tarjeta = ref('')
const caducidad = ref('')
const cvv = ref('')
const mensajeError = ref('')
const planNuevo = ref(route.query.plan || '')

let inscripciones = useCollection(collection(db, 'inscripciones'))

onAuthStateChanged(auth, (user) => {
  if (user) {
    logueado.value = true
    idUsuario.value = user.uid

    const refInscripciones = collection(db, 'inscripciones')
    const q = query(refInscripciones, where('usuario', '==', idUsuario.value))
    inscripciones = useCollection(q)
  } else {
    logueado.value = false
    idUsuario.value = ''
  }
})

async function confirmarPago() {
  mensajeError.value = ''

  if (!planNuevo.value) {
    mensajeError.value = 'No has elegido ninguna cuota.'
    return
  }

  if (inscripciones.value.length === 0) {
    mensajeError.value = 'No se encontro tu inscripcion.'
    return
  }

  const datosActualizados = {
    plan: planNuevo.value,
  }

  await updateDoc(doc(db, 'inscripciones', inscripciones.value[0].id), datosActualizados)
  router.push({ name: 'account' })
}

function cancelarPago() {
  router.push({ name: 'fees' })
}
</script>

<template>
  <section class="bank-page">
    <div class="bank-heading">
      <p>Payment</p>
      <h1>Bank details</h1>
      <span>Enter your details to finish changing your membership.</span>
    </div>

    <form v-if="logueado" class="bank-form" @submit.prevent="confirmarPago">
      <div class="field-group field-wide">
        <label for="holder">Account holder</label>
        <input id="holder" v-model="titular" type="text" required>
      </div>

      <div class="field-group field-wide">
        <label for="iban">IBAN</label>
        <input id="iban" v-model="iban" type="text" placeholder="ES00 0000 0000 0000 0000 0000" required>
      </div>

      <div class="field-group">
        <label for="card">Card number</label>
        <input id="card" v-model="tarjeta" type="text" inputmode="numeric" required>
      </div>

      <div class="field-group">
        <label for="date">Expiry date</label>
        <input id="date" v-model="caducidad" type="text" placeholder="MM/AA" required>
      </div>

      <div class="field-group">
        <label for="cvv">CVV</label>
        <input id="cvv" v-model="cvv" type="password" inputmode="numeric" required>
      </div>

      <div class="form-actions field-wide">
        <button type="submit">Confirm change</button>
        <button class="cancel-button" type="button" @click="cancelarPago">Cancel</button>
      </div>
      <p v-if="mensajeError" class="field-wide error-message">{{ mensajeError }}</p>
    </form>
  </section>
</template>

<style scoped>
.bank-page {
  display: grid;
  gap: 24px;
}

.bank-heading {
  max-width: 760px;
}

.bank-heading p {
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

.bank-heading span {
  color: #4b5563;
  font-size: 1.1rem;
}

.bank-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  padding: 28px;
}

.field-group {
  display: grid;
  gap: 8px;
}

.field-wide {
  grid-column: 1 / -1;
}

label {
  color: #111827;
  font-weight: 800;
}

input {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #111827;
  font: inherit;
  min-height: 46px;
  padding: 10px 12px;
}

input:focus {
  border-color: #d72638;
  outline: 3px solid rgba(215, 38, 56, 0.16);
}

.form-actions {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

button {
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

.cancel-button {
  background: #111827;
}

.error-message {
  border-radius: 8px;
  background: #fee2e2;
  color: #991b1b;
  font-weight: 700;
  padding: 10px 12px;
}

@media (max-width: 760px) {
  .bank-form {
    grid-template-columns: 1fr;
    padding: 22px;
  }
}
</style>
