<script setup>
import { ref } from 'vue'
import {
  browserSessionPersistence,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'
import { useRouter } from 'vue-router'

const auth = getAuth()
const provider = new GoogleAuthProvider()
const router = useRouter()

const logueado = ref(false)
const nombreUsuario = ref('')
const imgUsuario = ref('')
const idUsuario = ref('')

const email = ref('')
const password = ref('')
const errorMensaje = ref('')

onAuthStateChanged(auth, (user) => {
  if (user) {
    logueado.value = true
    nombreUsuario.value = user.displayName || user.email || 'Usuario'
    imgUsuario.value = user.photoURL || ''
    idUsuario.value = user.uid
  } else {
    logueado.value = false
    nombreUsuario.value = ''
    imgUsuario.value = ''
    idUsuario.value = ''
  }
})

async function iniciaSesionEmailPassword() {
  errorMensaje.value = ''

  try {
    await setPersistence(auth, browserSessionPersistence)
    await signInWithEmailAndPassword(auth, email.value, password.value)
    router.push({ name: 'account' })
  } catch {
    errorMensaje.value = 'No se pudo iniciar sesion. Revisa el correo y la contrasena.'
  }
}

async function iniciaSesionGoogle() {
  errorMensaje.value = ''

  try {
    await signInWithPopup(auth, provider)
    router.push({ name: 'account' })
  } catch {
    errorMensaje.value = 'No se pudo iniciar sesion con Google.'
  }
}
</script>

<template>
  <section class="auth-layout">
    <div class="auth-intro">
      <p>Member access</p>
      <h1>Log in to Silver's Gym</h1>
      <span>Access your membership, plan and upcoming activities.</span>
    </div>

    <div v-if="logueado" class="auth-form usuario">
      <img v-if="imgUsuario" :src="imgUsuario" alt="Profile photo" class="avatar">
      <h2>Welcome {{ nombreUsuario }}</h2>
      <button type="button" @click="$router.push({ name: 'account' })">Go to your account</button>
    </div>

    <form v-else class="auth-form" @submit.prevent="iniciaSesionEmailPassword">
      <label for="email">Email</label>
      <input id="email" v-model="email" name="email" type="email" autocomplete="email" required>

      <label for="password">Password</label>
      <input id="password" v-model="password" name="password" type="password" autocomplete="current-password" required>

      <div class="form-row">
        <label class="checkbox-label">
          <input type="checkbox" name="remember">
          Remember me
        </label>
        <a href="#">Forgot my password</a>
      </div>

      <button type="submit">Log in</button>
      <button class="google-button" type="button" @click="iniciaSesionGoogle">Continue with Google</button>

      <p v-if="errorMensaje" class="error-message">{{ errorMensaje }}</p>

      <p class="form-footer">
        Don't have an account yet?
        <RouterLink to="/inscribirse">Sign up here</RouterLink>
      </p>
    </form>
  </section>
</template>

<style scoped>
.auth-layout {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 34px;
  align-items: start;
}

.auth-intro {
  border-radius: 8px;
  background: #111827;
  color: #ffffff;
  padding: 36px;
}

.auth-intro p {
  color: #fecaca;
  font-weight: 850;
  text-transform: uppercase;
}

h1 {
  color: #ffffff;
  font-size: clamp(2rem, 4vw, 3.6rem);
  font-weight: 900;
  line-height: 1.03;
  margin: 12px 0 18px;
}

.auth-intro span {
  color: #d1d5db;
}

.auth-form {
  display: grid;
  gap: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  padding: 28px;
}

label,
.checkbox-label {
  color: #111827;
  font-weight: 800;
}

input,
select,
textarea {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #111827;
  font: inherit;
  min-height: 46px;
  padding: 10px 12px;
}

input:focus,
select:focus,
textarea:focus {
  border-color: #d72638;
  outline: 3px solid rgba(215, 38, 56, 0.16);
}

.form-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin: 6px 0 10px;
}

.checkbox-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.checkbox-label input {
  width: 18px;
  min-height: 18px;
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

.google-button {
  background: #111827;
}

.usuario {
  justify-items: start;
}

.usuario h2 {
  color: #111827;
  font-size: 1.6rem;
  font-weight: 850;
}

.avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
}

.error-message {
  border-radius: 8px;
  background: #fee2e2;
  color: #991b1b;
  font-weight: 700;
  padding: 10px 12px;
}

.form-footer {
  color: #4b5563;
  text-align: center;
}

a {
  color: #b91c2b;
  font-weight: 800;
}

@media (max-width: 840px) {
  .auth-layout {
    grid-template-columns: 1fr;
  }
}
</style>
