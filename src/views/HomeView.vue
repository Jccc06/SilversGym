<script setup>
import HeroSection from '../components/HeroSection.vue'
</script>

<template>
  <HeroSection />

  <section class="section">
    <div>
      <p class="section-label">Your training</p>
      <h2>Everything you need to start and stay consistent.</h2>
    </div>

    <div class="feature-grid">
      <article>
        <h3>Monthly plans</h3>
        <p>Gym access with flexible options based on your goals.</p>
      </article>
      <article>
        <h3>Coaches</h3>
        <p>Support to organize your routines and improve technique.</p>
      </article>
      <article>
        <h3>Friendly atmosphere</h3>
        <p>An active community to train with motivation every week.</p>
      </article>
    </div>
  </section>

  <section class="staff-section">
    <div>
      <p class="section-label">Staff</p>
      <h2>A close team to help you train better.</h2>
    </div>

    <div class="staff-grid">
      <article>
        <img
          src="https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=600&q=80"
          alt="Strength coach"
        >
        <div>
          <h3>Laura Martin</h3>
          <p>Strength training and gym technique.</p>
        </div>
      </article>

      <article>
        <img
          src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80"
          alt="Personal trainer"
        >
        <div>
          <h3>Carlos Vega</h3>
          <p>Personalized plans and weekly follow-up.</p>
        </div>
      </article>

      <article>
        <img
          src="https://images.unsplash.com/photo-1548690312-e3b507d8c110?auto=format&fit=crop&w=600&q=80"
          alt="Guided classes instructor"
        >
        <div>
          <h3>Marta Ruiz</h3>
          <p>Guided classes, mobility and conditioning.</p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.section {
  display: grid;
  grid-template-columns: 0.8fr 1.2fr;
  gap: 36px;
  margin-top: 56px;
  align-items: start;
}

.staff-section {
  display: grid;
  gap: 24px;
  margin-top: 56px;
}

.section-label {
  color: #d72638;
  font-weight: 850;
  text-transform: uppercase;
}

h2 {
  color: #111827;
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 900;
  line-height: 1.05;
  margin-top: 10px;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.staff-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

article {
  min-height: 190px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  padding: 22px;
}

.staff-grid article {
  min-height: 0;
  overflow: hidden;
  padding: 0;
}

.staff-grid img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.staff-grid div {
  padding: 20px;
}

h3 {
  color: #111827;
  font-size: 1.1rem;
  font-weight: 850;
  margin-bottom: 10px;
}

p {
  color: #4b5563;
}

@media (max-width: 900px) {
  .section,
  .feature-grid,
  .staff-grid {
    grid-template-columns: 1fr;
  }
}
</style>
