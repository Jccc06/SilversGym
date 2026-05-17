<script setup>
import { ref } from 'vue'
import { useCollection } from 'vuefire'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { supabase } from '@/supabase'

var archivo = null

const auth = getAuth()
const db = getFirestore()
const admin = 'admin@gmail.com'

const logueado = ref(false)
const admininit = ref(false)
const inscrito = ref(false)
const nombreUsuario = ref('')
const emailUsuario = ref('')
const idUsuario = ref('')
const textoOpinion = ref('')
const puntuacion = ref(5)
const editado = ref('')
const puntuacionEditada = ref(5)
const respuestaAdmin = ref('')
const errorMensaje = ref('')
const puntuaciones = ref([0, 1, 2, 3, 4, 5])

let opiniones = useCollection(collection(db, 'opiniones'))

// AUTH
onAuthStateChanged(auth, async (user) => {
  if (user) {
    logueado.value = true
    nombreUsuario.value = user.displayName || user.email || 'Usuario'
    emailUsuario.value = user.email || ''
    idUsuario.value = user.uid

    if (user.email == admin) {
      admininit.value = true
      inscrito.value = true
      opiniones = useCollection(collection(db, 'opiniones'))
    } else {
      admininit.value = false
      await comprobarInscripcion()
    }
  } else {
    logueado.value = false
    admininit.value = false
    inscrito.value = false
    nombreUsuario.value = ''
    emailUsuario.value = ''
    idUsuario.value = ''
  }
})

// COMPROBAR SI ESTA INSCRITO
async function comprobarInscripcion() {
  const refInscripciones = collection(db, 'inscripciones')
  const q = query(refInscripciones, where('usuario', '==', idUsuario.value))
  const snapshot = await getDocs(q)

  inscrito.value = !snapshot.empty
}

function adjuntarArchivo(e) {
  archivo = e.target.files[0] || null
}

// AÑADIR OPINION
async function anadirOpinion() {
  errorMensaje.value = ''

  if (!logueado.value) {
    errorMensaje.value = 'Tienes que iniciar sesion para dejar una opinion.'
    return
  }

  if (!inscrito.value) {
    errorMensaje.value = 'Solo los usuarios inscritos pueden dejar una opinion.'
    return
  }

  const textoLimpio = textoOpinion.value.trim()
  if (!textoLimpio) return

  var datosArchivo = ''
  var errorSup = false

  if (archivo) {
    const { error } = await supabase.storage.from('ArchivosAdjuntos').upload(archivo.name, archivo)
    const nombre = archivo.name

    if (error) {
      errorSup = true
    } else {
      const { data } = supabase.storage.from('ArchivosAdjuntos').getPublicUrl(nombre)
      datosArchivo = data.publicUrl
    }
  }

  if (archivo && errorSup) {
    errorMensaje.value = 'No se pudo subir la imagen.'
    return
  }

  await addDoc(collection(db, 'opiniones'), {
    textoOpinion: textoLimpio,
    puntuacion: Number(puntuacion.value),
    usuario: idUsuario.value,
    nombre: nombreUsuario.value,
    email: emailUsuario.value,
    respuesta: '',
    edicion: false,
    img: datosArchivo,
    fecha: new Date(),
  })

  textoOpinion.value = ''
  puntuacion.value = 5
  archivo = null
}

// EDITAR MI OPINION
function modoEdicion(item) {
  editado.value = item.textoOpinion
  puntuacionEditada.value = item.puntuacion ?? 5
  item.edicion = true
}

async function confirmarModoEdicion(item) {
  const nuevo = editado.value.trim()
  if (!nuevo) return

  await updateDoc(doc(db, 'opiniones', item.id), {
    textoOpinion: nuevo,
    puntuacion: Number(puntuacionEditada.value),
    editada: true,
  })

  item.edicion = false
  editado.value = ''
  puntuacionEditada.value = 5
}

function cancelarModoEdicion(item) {
  item.edicion = false
  editado.value = ''
  puntuacionEditada.value = 5
}

// RESPONDER COMO ADMIN
async function responderOpinion(item) {
  const textoLimpio = respuestaAdmin.value.trim()
  if (!textoLimpio) return

  await updateDoc(doc(db, 'opiniones', item.id), {
    respuesta: textoLimpio,
  })

  respuestaAdmin.value = ''
}

// BORRAR COMO ADMIN
async function borrarOpinion(item) {
  if (!confirm('Eliminar opinion?')) return

  await deleteDoc(doc(db, 'opiniones', item.id))
}
</script>

<template>
  <section class="page-heading">
    <p>Reviews</p>
    <h1>What our members say</h1>
  </section>

  <form v-if="logueado && inscrito && !admininit" class="review-form" @submit.prevent="anadirOpinion">
    <label for="opinion">Write your review</label>
    <textarea
      id="opinion"
      v-model="textoOpinion"
      rows="4"
      placeholder="Tell us about your experience at Silver's Gym"
      required
    ></textarea>

    <label for="puntuacion">Rating</label>
    <select id="puntuacion" v-model="puntuacion">
      <option v-for="numero in puntuaciones" :key="numero" :value="numero">
        {{ numero }}
      </option>
    </select>

    <label for="imagen">Optional image</label>
    <input id="imagen" type="file" accept="image/*" @change="adjuntarArchivo">

    <button type="submit">Post review</button>
  </form>

  <div v-else-if="!logueado" class="notice">
    <p>Log in to leave your review.</p>
    <RouterLink to="/iniciar-sesion">Log in</RouterLink>
  </div>

  <div v-else-if="!inscrito" class="notice">
    <p>You must be a member to leave a review.</p>
    <RouterLink to="/inscribirse">Sign up</RouterLink>
  </div>

  <p v-if="errorMensaje" class="error-message">{{ errorMensaje }}</p>

  <section class="reviews-grid" aria-label="Customer reviews">
    <article v-for="item in opiniones" :key="item.id">
      <div v-if="!item.edicion">
        <p class="rating">Rating: {{ item.puntuacion ?? 0 }}/5</p>
        <small v-if="item.editada" class="edited-label">Edited</small>
        <img v-if="item.img" :src="item.img" alt="Review image" class="review-image">
        <p class="quote">"{{ item.textoOpinion }}"</p>
      </div>

      <form v-else class="answer-form" @submit.prevent="confirmarModoEdicion(item)">
        <label :for="`editar-${item.id}`">Edit review</label>
        <textarea
          :id="`editar-${item.id}`"
          v-model="editado"
          rows="3"
          :placeholder="item.textoOpinion"
        ></textarea>

        <label :for="`puntuacion-editar-${item.id}`">Rating</label>
        <select :id="`puntuacion-editar-${item.id}`" v-model="puntuacionEditada">
          <option v-for="numero in puntuaciones" :key="numero" :value="numero">
            {{ numero }}
          </option>
        </select>

        <div class="actions">
          <button type="submit">Confirm</button>
          <button type="button" @click="cancelarModoEdicion(item)">Cancel</button>
        </div>
      </form>

      <strong>{{ item.nombre }}</strong>
      <span>{{ item.email }}</span>

      <div v-if="item.usuario === idUsuario && !item.edicion" class="actions">
        <button type="button" @click="modoEdicion(item)">Edit</button>
      </div>

      <div v-if="item.respuesta" class="admin-answer">
        <strong>Silver's Gym reply</strong>
        <p>{{ item.respuesta }}</p>
      </div>

      <form v-if="admininit" class="answer-form" @submit.prevent="responderOpinion(item)">
        <label :for="`respuesta-${item.id}`">Reply to review</label>
        <textarea
          :id="`respuesta-${item.id}`"
          v-model="respuestaAdmin"
          rows="3"
          placeholder="Write a reply as admin"
        ></textarea>
        <div class="actions">
          <button type="submit">Reply</button>
          <button class="danger-button" type="button" @click="borrarOpinion(item)">Delete</button>
        </div>
      </form>
    </article>

    <p v-if="opiniones.length === 0" class="empty-message">There are no reviews yet.</p>
  </section>
</template>

<style scoped>
.page-heading {
  max-width: 760px;
  margin-bottom: 28px;
}

.page-heading p {
  color: #d72638;
  font-weight: 850;
  text-transform: uppercase;
}

h1 {
  color: #111827;
  font-size: clamp(2.3rem, 5vw, 4.5rem);
  font-weight: 900;
  line-height: 1;
  margin-top: 8px;
}

.reviews-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-top: 22px;
}

article {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  padding: 24px;
}

.review-form,
.notice {
  display: grid;
  gap: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  margin-bottom: 22px;
  padding: 24px;
}

.notice {
  align-items: center;
  grid-template-columns: 1fr auto;
}

label {
  color: #111827;
  font-weight: 850;
}

input,
textarea,
select {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #111827;
  font: inherit;
  min-height: 44px;
  padding: 10px 12px;
}

textarea {
  resize: vertical;
}

input[type="file"] {
  padding: 9px 12px;
}

textarea:focus,
input:focus,
select:focus {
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

.rating {
  color: #d72638;
  font-weight: 850;
  margin-bottom: 10px;
}

.edited-label {
  display: inline-flex;
  width: fit-content;
  border-radius: 8px;
  background: #f3f4f6;
  color: #4b5563;
  font-weight: 800;
  margin-bottom: 12px;
  padding: 6px 10px;
}

.review-image {
  width: 100%;
  max-height: 220px;
  border-radius: 8px;
  object-fit: cover;
  margin-bottom: 16px;
}

.quote {
  color: #111827;
  font-size: 1.18rem;
  font-weight: 750;
  line-height: 1.45;
  margin-bottom: 28px;
}

strong {
  color: #111827;
  font-weight: 850;
}

span {
  color: #6b7280;
  margin-top: 4px;
}

.admin-answer {
  border-left: 4px solid #d72638;
  margin-top: 20px;
  padding-left: 14px;
}

.admin-answer p {
  color: #4b5563;
}

.answer-form {
  display: grid;
  gap: 10px;
  border-top: 1px solid #e5e7eb;
  margin-top: 20px;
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

@media (max-width: 840px) {
  .reviews-grid,
  .notice {
    grid-template-columns: 1fr;
  }
}
</style>
