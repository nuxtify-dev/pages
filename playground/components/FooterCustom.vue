<script setup lang="ts">
interface UseCaseLink {
  text: string
  to: string
}

const useCaseLinks: UseCaseLink[] = [
  { text: 'Agencies', to: '/agencies' },
  { text: 'Creators', to: '/creators' },
  { text: 'Freelancers', to: '/freelancers' },
  { text: 'Indie Hackers', to: '/indie-hackers' },
  { text: 'Marketing Teams', to: '/marketing-teams' },
  { text: 'Newsletters', to: '/newsletters' },
  { text: 'SaaS', to: '/saas' },
  { text: 'Startups', to: '/startups' },
]
</script>

<template>
  <v-row class="mb-2">
    <v-col cols="12">
      <v-divider class="mb-6 opacity-20" />

      <div class="d-flex flex-wrap align-center gc-5 gr-2 text-body-2">
        <span class="text-caption font-weight-bold text-uppercase opacity-60">
          Nuxtify for
        </span>

        <NuxtLink
          v-for="link in useCaseLinks"
          :key="link.text"
          :to="link.to"
          class="opacity-80 link-hover"
        >
          {{ link.text }}
        </NuxtLink>
      </div>
    </v-col>
  </v-row>
</template>

<style scoped>
a {
  color: inherit;
}
</style>
