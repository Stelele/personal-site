<template>
  <UApp>
    <UHeader :mode="'drawer'" title="">
      <template #body>
        <UNavigationMenu :items="items" orientation="vertical" class="-mx-2.5" />
      </template>
    </UHeader>
    <UMain>
      <PageBase>
        <RouterView />
      </PageBase>
      <PageSearch />
    </UMain>
  </UApp>
</template>

<script setup lang="ts">
import { useSeoMeta } from "@unhead/vue";
import { NavigationMenuItem } from "@nuxt/ui";
import { computed, onBeforeMount, watch } from "vue";
import { RouterView, useRoute } from "vue-router";
import { useSideBarStore } from "@/stores/sidebar-store";
import { useArticlesStore } from "@/stores/aritcles-store";
import { useBooksStore } from "@/stores/books-store";
import { useShortcutsStore } from "./stores/shortcuts-store";

const shortcutStore = useShortcutsStore();
const articlesStore = useArticlesStore();
const booksStore = useBooksStore();
const sideBarStore = useSideBarStore();

onBeforeMount(() => {
  sideBarStore.init(window.location.pathname);
  articlesStore.update();
  // Loaded up front because the sidebar's genre entries are built from it.
  booksStore.update();
});

// The genre entries arrive after the first init, so a page opened directly on a
// genre would otherwise leave "All reviews" highlighted instead of the genre.
const route = useRoute();
watch(
  () => booksStore.genres,
  () => sideBarStore.init(route.path)
);

useSeoMeta({
  titleTemplate: "%s | Gift Mugweni",
  ogImage: "/assets/logo.png",
  twitterCard: "summary_large_image",
  twitterImage: "/assets/logo.png",
  ogSiteName: "Gift Mugweni",
});

const items = computed<NavigationMenuItem[]>(() => sideBarStore.links as NavigationMenuItem[]);

defineShortcuts(shortcutStore.shortcuts);
</script>
