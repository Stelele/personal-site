<template>
  <div class="min-w-full min-h-full lg:p-8">
    <UContainer class="lg:max-w-9/10">
      <UBreadcrumb :items="breadcrumbLinks" class="mb-4" />

      <UAlert
        v-if="booksStore.hasFailed"
        color="error"
        variant="subtle"
        icon="i-heroicons-exclamation-triangle"
        title="Book review could not be loaded"
        description="The CMS did not respond. This is usually temporary."
      />

      <PostSkeleton v-else-if="isLoading" />

      <UCard v-else-if="isNotFound" variant="ghost" class="w-full">
        <p class="text-muted text-center py-8">The requested review could not be found.</p>
      </UCard>

      <UCard v-else-if="review" variant="ghost" class="w-full">
        <template #header>
          <h1 class="text-2xl md:text-3xl font-bold">
            {{ review.title }}
          </h1>
          <div class="flex flex-wrap items-center gap-2 mt-3">
            <UBadge color="neutral" variant="subtle">
              {{ review.tag }}
            </UBadge>
            <span v-if="review.publishedOn" class="text-sm text-muted">
              {{ formatDate(review.publishedOn) }}
            </span>
          </div>
          <img
            v-if="review.coverImageUrl"
            :src="review.coverImageUrl"
            :alt="review.title"
            class="w-full mt-4 rounded-lg"
          />
        </template>

        <div ref="contentRef" class="post-body">
          <article
            class="prose prose-xl prose-slate prose-invert max-w-none text-justify leading-relaxed"
            v-html="augmentedContent"
          />
        </div>
      </UCard>
    </UContainer>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { useSeoMeta } from "@unhead/vue";
import type { BreadcrumbItem } from "@nuxt/ui";
import { useBooksStore } from "@/stores/books-store";
import { useSideBarStore } from "@/stores/sidebar-store";
import { usePostRenderer } from "@/composables/usePostRenderer";
import { usePlyrAudio } from "@/composables/usePlyrAudio";
import PostSkeleton from "@/components/PostSkeleton.vue";
import type { Post } from "@/helpers/type";
import "plyr/dist/plyr.css";

const route = useRoute();
const booksStore = useBooksStore();
const sidebarStore = useSideBarStore();

const genreSlug = computed(() => route.params.genre as string);
const genre = computed(() => booksStore.findGenre(genreSlug.value));
const review = computed(() => booksStore.findReview(route.params.slug as string));

onMounted(() => {
  if (!booksStore.isLoaded) booksStore.update();
});

// The renderer works on the shared Post shape, so a review is adapted rather
// than the renderer being taught a second type.
const asPost = computed<Post | undefined>(() => {
  const r = review.value;
  if (!r) return undefined;
  return {
    id: r.id,
    title: r.title,
    brief: r.description ?? "",
    link: r.slug,
    coverImage: r.coverImageUrl ?? undefined,
    publishDate: r.publishedOn ?? "",
    updateDate: r.publishedOn ?? "",
    tags: [r.tag],
    content: r.content,
  };
});

const contentType = computed<"markdown" | "html">(() => "markdown");
const isDataReady = computed(() => booksStore.isLoaded);

const { augmentedContent, isLoading, isNotFound, formatDate } = usePostRenderer({
  post: asPost,
  contentType,
  isDataReady,
});

const contentRef = ref<HTMLElement | null>(null);
usePlyrAudio({ containerRef: contentRef, contentChanged: augmentedContent });

const breadcrumbLinks = computed<BreadcrumbItem[]>(() => [
  { label: "Home", to: "/", onClick: () => sidebarStore.init("/") },
  { label: "Books", to: "/books", onClick: () => sidebarStore.init("/books") },
  {
    label: genre.value?.label ?? genreSlug.value,
    to: `/books/${genreSlug.value}`,
    onClick: () => sidebarStore.init(`/books/${genreSlug.value}`),
  },
  { label: review.value?.title ?? "" },
]);

useSeoMeta({
  title: () => (review.value ? `${review.value.title} - Book Review` : "Book Review"),
  description: () => review.value?.description ?? "A book review.",
});
</script>
