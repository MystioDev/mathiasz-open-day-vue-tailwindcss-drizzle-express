<template>
  <section class="space-y-6">
    <!-- Section Header + Search / Filter -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div class="flex items-center gap-2">
          <span class="inline-block h-5 w-1.5 rounded-full bg-emerald-600"></span>
          <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">
            Meghirdetett nyílt órák
          </h2>
        </div>
        <p class="mt-1 text-sm text-slate-600">
          Válaszd ki a számodra érdekes órákat és foglalj helyet egyetlen kattintással.
        </p>
      </div>

      <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Keresés tantárgy, tanár, terem..."
          class="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:w-64"
        />
        <label class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
          <input
            v-model="onlyAvailable"
            type="checkbox"
            class="size-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
          />
          Csak szabad helyek
        </label>
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="n in 3"
        :key="n"
        class="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
      ></div>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="filteredLessons.length === 0"
      class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"
    >
      <p class="text-base font-semibold text-slate-800">
        Nincs a szűrésnek megfelelő nyílt óra.
      </p>
      <p class="mt-1 text-sm text-slate-500">
        Próbálj meg más keresőszót, vagy kapcsold ki a szűrőt.
      </p>
      <button
        v-if="searchQuery || onlyAvailable"
        type="button"
        @click="resetFilters"
        class="mt-4 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
      >
        Szűrők törlése
      </button>
    </div>

    <!-- Lessons Grid -->
    <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <article
        v-for="lesson in filteredLessons"
        :key="lesson.id"
        :class="[
          'flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition',
          lesson.isRegistered
            ? 'border-emerald-400 ring-1 ring-emerald-500/20'
            : 'border-slate-200/90 hover:border-emerald-300',
        ]"
      >
        <div>
          <!-- Top badges: Time & Room -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200/70">
              {{ formatTimeRange(lesson.startTime, lesson.endTime) }}
            </span>
            <span class="inline-flex items-center rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800 border border-sky-200/70">
              Terem: {{ lesson.room }}
            </span>
          </div>

          <!-- Date -->
          <p class="mt-2.5 text-xs font-medium text-slate-500">
            {{ formatDate(lesson.startTime) }}
          </p>

          <!-- Subject & Teacher -->
          <h3 class="mt-1 text-base font-bold text-slate-900">
            {{ lesson.subject }}
          </h3>
          <p class="mt-1 text-sm text-slate-600">
            Tanár: <span class="font-medium text-slate-800">{{ lesson.teacher }}</span>
          </p>

          <p
            v-if="lesson.description"
            class="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500"
          >
            {{ lesson.description }}
          </p>
        </div>

        <!-- Capacity & Action -->
        <div class="mt-5 border-t border-slate-100 pt-4">
          <div class="flex items-center justify-between text-xs">
            <span
              :class="[
                'font-semibold',
                lesson.availableSpots === 0
                  ? 'text-rose-600'
                  : lesson.availableSpots <= 3
                    ? 'text-amber-600'
                    : 'text-emerald-700',
              ]"
            >
              {{
                lesson.availableSpots === 0
                  ? "Betelt (0 szabad hely)"
                  : `${lesson.availableSpots} szabad hely`
              }}
            </span>
            <span class="text-slate-400">
              {{ lesson.registeredCount }} / {{ lesson.capacity }} fő
            </span>
          </div>

          <!-- Capacity progress bar -->
          <div class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              class="h-full rounded-full transition-all duration-300"
              :class="
                lesson.availableSpots === 0
                  ? 'bg-rose-500'
                  : lesson.availableSpots <= 3
                    ? 'bg-amber-500'
                    : 'bg-emerald-600'
              "
              :style="{
                width: `${Math.min(100, (lesson.registeredCount / lesson.capacity) * 100)}%`,
              }"
            ></div>
          </div>

          <!-- Action Buttons -->
          <div class="mt-4">
            <div v-if="lesson.isRegistered" class="flex items-center gap-2">
              <span class="inline-flex flex-1 items-center justify-center rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 border border-emerald-200">
                Jelentkezve ✓
              </span>
              <button
                type="button"
                :disabled="busyLessonId === lesson.id"
                @click="$emit('cancel', lesson)"
                class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {{ busyLessonId === lesson.id ? "..." : "Visszamondás" }}
              </button>
            </div>

            <button
              v-else
              type="button"
              :disabled="lesson.availableSpots === 0 || busyLessonId === lesson.id"
              @click="$emit('register', lesson)"
              :class="[
                'w-full rounded-xl px-4 py-2.5 text-xs font-semibold transition',
                lesson.availableSpots === 0
                  ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                  : 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700 cursor-pointer',
              ]"
            >
              {{
                busyLessonId === lesson.id
                  ? "Jelentkezés..."
                  : lesson.availableSpots === 0
                    ? "Betelt"
                    : "Jelentkezés az órára"
              }}
            </button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<script>
import { formatDate, formatTimeRange } from "../utils/format";

export default {
  name: "LessonBrowser",
  props: {
    lessons: { type: Array, required: true },
    loading: { type: Boolean, default: false },
    busyLessonId: { type: Number, default: null },
  },
  emits: ["register", "cancel"],
  data() {
    return {
      searchQuery: "",
      onlyAvailable: false,
    };
  },
  computed: {
    filteredLessons() {
      const q = this.searchQuery.trim().toLowerCase();
      return this.lessons.filter((lesson) => {
        if (this.onlyAvailable && lesson.availableSpots <= 0) return false;
        if (!q) return true;
        return (
          lesson.subject.toLowerCase().includes(q) ||
          lesson.teacher.toLowerCase().includes(q) ||
          lesson.room.toLowerCase().includes(q)
        );
      });
    },
  },
  methods: {
    formatDate,
    formatTimeRange,
    resetFilters() {
      this.searchQuery = "";
      this.onlyAvailable = false;
    },
  },
};
</script>
