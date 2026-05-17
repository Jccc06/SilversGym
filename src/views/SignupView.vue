<script setup>
import { ref } from 'vue'
import {
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  setPersistence,
  updateProfile,
} from 'firebase/auth'
import { addDoc, collection, getFirestore } from 'firebase/firestore'
import { useRouter } from 'vue-router'

const auth = getAuth()
const db = getFirestore()
const router = useRouter()

const nombre = ref('')
const dni = ref('')
const email = ref('')
const telefono = ref('')
const fechaNacimiento = ref('')
const objetivo = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const errorMensaje = ref('')

async function registro() {
  errorMensaje.value = ''

  if (password.value !== passwordConfirmation.value) {
    errorMensaje.value = 'Las contrasenas no coinciden.'
    return
  }

  try {
    await setPersistence(auth, browserSessionPersistence)
    const userCredential = await createUserWithEmailAndPassword(auth, email.value, password.value)

    await updateProfile(userCredential.user, {
      displayName: nombre.value,
    })

    await addDoc(collection(db, 'inscripciones'), {
      usuario: userCredential.user.uid,
      nombre: nombre.value,
      dni: dni.value,
      email: email.value,
      telefono: telefono.value,
      fechaNacimiento: fechaNacimiento.value,
      plan: '',
      objetivo: objetivo.value,
      creadoEn: new Date(),
    })

    router.push({ name: 'account' })
  } catch {
    errorMensaje.value = 'No se pudo completar la inscripcion. Revisa los datos e intentalo otra vez.'
  }
}
</script>

<template>
  <section class="signup-heading">
    <p>Sign up</p>
    <h1>Join Silver's Gym</h1>
    <span>Fill in your details to create your membership.</span>
  </section>

  <form class="signup-form" @submit.prevent="registro">
    <div class="field-group">
      <label for="name">Full name</label>
      <input id="name" v-model="nombre" name="name" type="text" autocomplete="name" required>
    </div>

    <div class="field-group">
      <label for="dni">ID document</label>
      <input id="dni" v-model="dni" name="dni" type="text" required>
    </div>

    <div class="field-group">
      <label for="signup-email">Email</label>
      <input id="signup-email" v-model="email" name="email" type="email" autocomplete="email" required>
    </div>

    <div class="field-group">
      <label for="phone">Phone</label>
      <input id="phone" v-model="telefono" name="phone" type="tel" autocomplete="tel" required>
    </div>

    <div class="field-group">
      <label for="birthdate">Date of birth</label>
      <input id="birthdate" v-model="fechaNacimiento" name="birthdate" type="date" required>
    </div>

    <div class="field-group field-wide">
      <label for="goal">Main goal</label>
      <textarea id="goal" v-model="objetivo" name="goal" rows="4" placeholder="Example: build strength, lose weight or improve fitness"></textarea>
    </div>

    <div class="field-group">
      <label for="signup-password">Create password</label>
      <input id="signup-password" v-model="password" name="password" type="password" autocomplete="new-password" required>
    </div>

    <div class="field-group">
      <label for="password-confirmation">Confirm password</label>
      <input id="password-confirmation" v-model="passwordConfirmation" name="passwordConfirmation" type="password" autocomplete="new-password" required>
    </div>

    <label class="terms field-wide">
      <input type="checkbox" name="terms" required>
      I accept the membership terms and privacy policy.
    </label>

    <button class="field-wide" type="submit">Submit sign up</button>

    <p v-if="errorMensaje" class="field-wide error-message">{{ errorMensaje }}</p>

    <p class="field-wide form-footer">
      Already have an account?
      <RouterLink to="/iniciar-sesion">Log in</RouterLink>
    </p>
  </form>
</template>

<style scoped>
.signup-heading {
  max-width: 760px;
  margin-bottom: 28px;
}

.signup-heading p {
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

.signup-heading span {
  color: #4b5563;
  font-size: 1.1rem;
}

.signup-form {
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

textarea {
  resize: vertical;
}

input:focus,
select:focus,
textarea:focus {
  border-color: #d72638;
  outline: 3px solid rgba(215, 38, 56, 0.16);
}

.terms {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.terms input {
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

@media (max-width: 760px) {
  .signup-form {
    grid-template-columns: 1fr;
    padding: 22px;
  }
}
</style>
