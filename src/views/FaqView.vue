<script setup>
import { ref } from 'vue'
import { useCollection } from 'vuefire'
import { addDoc, collection, deleteDoc, doc, getFirestore, updateDoc } from 'firebase/firestore'
import { getAuth, onAuthStateChanged } from 'firebase/auth'

const auth = getAuth()
const db = getFirestore()
const admin = 'admin@gmail.com'

const logueado = ref(false)
const admininit = ref(false)
const nombreUsuario = ref('')
const emailUsuario = ref('')
const idUsuario = ref('')
const textoPregunta = ref('')
const respuestaAdmin = ref('')
const editado = ref('')
const errorMensaje = ref('')

let preguntas = useCollection(collection(db, 'preguntas'))

onAuthStateChanged(auth, (user) => {
  if (user) {
    logueado.value = true
    admininit.value = user.email == admin
    nombreUsuario.value = user.displayName || user.email || 'Usuario'
    emailUsuario.value = user.email || ''
    idUsuario.value = user.uid
  } else {
    logueado.value = false
    admininit.value = false
    nombreUsuario.value = ''
    emailUsuario.value = ''
    idUsuario.value = ''
  }
})

async function anadirPregunta() {
  errorMensaje.value = ''

  if (!logueado.value) {
    errorMensaje.value = 'Tienes que iniciar sesion para hacer una pregunta.'
    return
  }

  const textoLimpio = textoPregunta.value.trim()
  if (!textoLimpio) return

  await addDoc(collection(db, 'preguntas'), {
    pregunta: textoLimpio,
    respuesta: '',
    usuario: idUsuario.value,
    nombre: nombreUsuario.value,
    email: emailUsuario.value,
    edicion: false,
    fecha: new Date(),
  })

  textoPregunta.value = ''
}

function modoEdicion(item) {
  editado.value = item.pregunta
  item.edicion = true
}

async function confirmarModoEdicion(item) {
  const nuevo = editado.value.trim()
  if (!nuevo) return

  await updateDoc(doc(db, 'preguntas', item.id), {
    pregunta: nuevo,
  })

  item.edicion = false
  editado.value = ''
}

function cancelarModoEdicion(item) {
  item.edicion = false
  editado.value = ''
}

async function responderPregunta(item) {
  const textoLimpio = respuestaAdmin.value.trim()
  if (!textoLimpio) return

  await updateDoc(doc(db, 'preguntas', item.id), {
    respuesta: textoLimpio,
  })

  respuestaAdmin.value = ''
}

async function borrarPregunta(item) {
  if (!confirm('Eliminar pregunta?')) return

  await deleteDoc(doc(db, 'preguntas', item.id))
}
</script>

<template>
  <section class="page-heading">
    <p>FAQ</p>
    <h1>Ask what you need to know</h1>
    <span>Members can ask questions and the admin can reply from here.</span>
  </section>

  <form v-if="logueado && !admininit" class="question-form" @submit.prevent="anadirPregunta">
    <label for="pregunta">Your question</label>
    <textarea
      id="pregunta"
      v-model="textoPregunta"
      rows="4"
      placeholder="Example: can I change my plan in the middle of the month?"
      required
    ></textarea>

    <button type="submit">Send question</button>
  </form>

  <div v-else-if="!logueado" class="notice">
    <p>Log in to ask a question.</p>
    <RouterLink to="/iniciar-sesion">Log in</RouterLink>
  </div>

  <p v-if="errorMensaje" class="error-message">{{ errorMensaje }}</p>

  <section class="questions-list" aria-label="Frequently asked questions">
    <article v-for="item in preguntas" :key="item.id">
      <div v-if="!item.edicion">
        <p class="question-label">Question</p>
        <h2>{{ item.pregunta }}</h2>
      </div>

      <form v-else class="answer-form" @submit.prevent="confirmarModoEdicion(item)">
        <label :for="`editar-${item.id}`">Edit question</label>
        <textarea
          :id="`editar-${item.id}`"
          v-model="editado"
          rows="3"
          :placeholder="item.pregunta"
        ></textarea>

        <div class="actions">
          <button type="submit">Confirm</button>
          <button type="button" @click="cancelarModoEdicion(item)">Cancel</button>
        </div>
      </form>

      <strong>{{ item.nombre }}</strong>
      <span>{{ item.email }}</span>

      <div v-if="item.usuario === idUsuario && !item.edicion && !item.respuesta" class="actions">
        <button type="button" @click="modoEdicion(item)">Edit</button>
      </div>

      <div v-if="item.respuesta" class="admin-answer">
        <strong>Silver's Gym answer</strong>
        <p>{{ item.respuesta }}</p>
      </div>

      <form v-if="admininit" class="answer-form" @submit.prevent="responderPregunta(item)">
        <label :for="`respuesta-${item.id}`">Answer question</label>
        <textarea
          :id="`respuesta-${item.id}`"
          v-model="respuestaAdmin"
          rows="3"
          placeholder="Write an answer as admin"
        ></textarea>
        <div class="actions">
          <button type="submit">Answer</button>
          <button class="danger-button" type="button" @click="borrarPregunta(item)">Delete</button>
        </div>
      </form>
    </article>

    <p v-if="preguntas.length === 0" class="empty-message">There are no questions yet.</p>
  </section>
</template>

<style scoped>
.page-heading {
  max-width: 760px;
  margin-bottom: 28px;
}

.page-heading p,
.question-label {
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

.page-heading span,
span {
  color: #4b5563;
}

.question-form,
.notice,
article {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  padding: 24px;
}

.question-form {
  display: grid;
  gap: 12px;
  margin-bottom: 22px;
}

.notice {
  display: grid;
  align-items: center;
  grid-template-columns: 1fr auto;
  gap: 12px;
  margin-bottom: 22px;
}

.notice p {
  color: #4b5563;
}

.questions-list {
  display: grid;
  gap: 16px;
}

article {
  display: grid;
  gap: 8px;
}

h2 {
  color: #111827;
  font-size: clamp(1.4rem, 3vw, 2rem);
  font-weight: 850;
  line-height: 1.18;
  margin-top: 6px;
}

strong,
label {
  color: #111827;
  font-weight: 850;
}

textarea {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #111827;
  font: inherit;
  min-height: 44px;
  padding: 10px 12px;
  resize: vertical;
}

textarea:focus {
  border-color: #d72638;
  outline: 3px solid rgba(215, 38, 56, 0.16);
}

button,
.notice a {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: fit-content;
  min-height: 44px;
  border: 0;
  border-radius: 8px;
  background: #d72638;
  color: #ffffff;
  cursor: pointer;
  font: inherit;
  font-weight: 850;
  padding: 10px 16px;
}

.danger-button {
  background: #111827;
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.admin-answer {
  border-left: 4px solid #d72638;
  margin-top: 14px;
  padding-left: 14px;
}

.admin-answer p {
  color: #4b5563;
}

.answer-form {
  display: grid;
  gap: 10px;
  border-top: 1px solid #e5e7eb;
  margin-top: 14px;
  padding-top: 18px;
}

.error-message,
.empty-message {
  border-radius: 8px;
  background: #fee2e2;
  color: #991b1b;
  font-weight: 700;
  padding: 10px 12px;
}

@media (max-width: 760px) {
  .notice {
    grid-template-columns: 1fr;
  }
}
</style>
