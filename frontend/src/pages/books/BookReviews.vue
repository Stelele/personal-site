<template>
  <div class="min-w-full min-h-full p-8">
    <UBreadcrumb :items="breadcrumbLinks" class="mb-4" />

    <UPageHeader :title="title" :description="description" class="mb-8" />

    <div
      v-if="!booksStore.isLoaded && !booksStore.hasFailed"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
    >
      <div v-for="i in 6" :key="i" class="bg-[--ui-bg-alt] rounded-lg overflow-hidden">
        <USkeleton class="w-full h-40" />
        <div class="p-4 space-y-3">
          <USkeleton class="w-3/4 h-5" />
          <USkeleton class="w-1/2 h-4" />
        </div>
      </div>
    </div>

    <UAlert
      v-else-if="booksStore.hasFailed"
      color="error"
      variant="subtle"
      icon="i-heroicons-exclamation-triangle"
      title="Book reviews could not be loaded"
      description="The CMS did not respond. This is usually temporary."
    />

    <UAlert
      v-else-if="genreSlug && !genre"
      color="error"
      variant="subtle"
      icon="i-heroicons-exclamation-triangle"
      title="Unknown genre"
      description="No published review is tagged with that genre."
    />

    <UCard v-else-if="!reviews.length" variant="ghost" class="w-full">
      <p class="text-muted text-center py-8">No reviews published yet.</p>
    </UCard>

    <template v-else>
      <div v-if="!genreSlug" class="flex flex-wrap gap-2 mb-8">
        <UButton
          v-for="g in booksStore.genres"
          :key="g.slug"
          :label="`${g.label} (${g.count})`"
          :to="`/books/${g.slug}`"
          color="neutral"
          variant="subtle"
          size="sm"
          @click="sidebarStore.init(`/books/${g.slug}`)"
        />
      </div>

      <UBlogPosts
        orientation="vertical"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        <UBlogPost
          v-for="review in reviews"
          :key="review.id"
          :title="review.title"
          :description="review.description ?? ''"
          :image="review.coverImageUrl || '/blog-empty.jpg'"
          :date="review.publishedOn ? formatDate(review.publishedOn) : undefined"
          :badge="{ label: review.tag, color: 'neutral', variant: 'subtle' }"
          :to="`/books/${toGenreSlug(review.tag)}/${review.slug}`"
        />
      </UBlogPosts>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useSeoMeta } from "@unhead/vue";
import type { BreadcrumbItem } from "@nuxt/ui";
import moment from "moment";
import { genreSlug as toGenreSlug, useBooksStore } from "@/stores/books-store";
import { useSideBarStore } from "@/stores/sidebar-store";

const route = useRoute();
const booksStore = useBooksStore();
const sidebarStore = useSideBarStore();

// One page for both /books and /books/:genre: the genre view is the same list,
// filtered, so a second component would only duplicate the loading states.
const genreSlug = computed(() => (route.params.genre as string | undefined) ?? "");
const genre = computed(() => booksStore.findGenre(genreSlug.value));

const reviews = computed(() =>
  genreSlug.value ? booksStore.getReviewsByGenre(genreSlug.value) : booksStore.reviews
);

const title = computed(() => (genre.value ? `${genre.value.label} Books` : "Book Reviews"));
const description = computed(() =>
  genre.value
    ? `Reviews of the ${genre.value.label.toLowerCase()} books I have read.`
    : "Reviews of the books I have read, grouped by genre."
);

onMounted(() => {
  if (!booksStore.isLoaded) booksStore.update();
});

function formatDate(date: string): string {
  return moment(date).format("MMMM D, YYYY");
}

const breadcrumbLinks = computed<BreadcrumbItem[]>(() => [
  { label: "Home", to: "/", onClick: () => sidebarStore.init("/") },
  ...(genreSlug.value
    ? [
        { label: "Books", to: "/books", onClick: () => sidebarStore.init("/books") },
        { label: genre.value?.label ?? genreSlug.value },
      ]
    : [{ label: "Books" }]),
]);

useSeoMeta({
  title: () => title.value,
  description: () => description.value,
});
</script>
