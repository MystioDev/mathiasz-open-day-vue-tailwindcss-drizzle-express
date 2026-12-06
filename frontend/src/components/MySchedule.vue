<template>
  <section class="space-y-6">
    <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div class="flex items-center gap-2">
          <span class="inline-block h-5 w-1.5 rounded-full bg-emerald-600"></span>
          <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">
            Saját órarendem
          </h2>
        </div>
        <p class="mt-1 text-sm text-slate-600">
          Itt találod a lefoglalt nyílt óráidat időrendben. Szükség esetén itt tudod visszamondani a jelentkezést.
        </p>
      </div>

      <button
        type="button"
        @click="$emit('browse')"
        class="self-start rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
      >
        + További órák böngészése
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-3">
      <div
        v-for="n in 2"
        :key="n"
        class="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white"
      ></div>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="myLessons.length === 0"
      class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"
    >
      <p class="text-base font-semibold text-slate-800">
        Még nincs lefoglalt nyílt órád.
      </p>
      <p class="mt-1 text-sm text-slate-500">
        Böngéssz a meghirdetett órák között, és jelentkezz egy gombnyomással!
      </p>
      <button
        type="button"
        @click="$emit('browse')"
        class="mt-4 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 cursor-pointer"
      >
        Nyílt órák megtekintése
      </button>
    </div>

    <!-- Schedule List -->
    <div v-else class="space-y-3.5">
      <article
        v-for="item in myLessons"
        :key="item.id"
        class="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
      >
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200/70">
              {{ formatTimeRange(item.startTime, item.endTime) }}
            </span>
            <span class="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800 border border-sky-200/70">
              Terem: {{ item.room }}
            </span>
            <span class="text-xs font-medium text-slate-500">
              {{ formatDate(item.startTime) }}
            </span>
          </div>

          <h3 class="text-base font-bold text-slate-900">
            {{ item.subject }}
          </h3>
          <p class="text-sm text-slate-600">
            Tanár: <span class="font-medium text-slate-800">{{ item.teacher }}</span>
          </p>
        </div>

        <button
          type="button"
          :disabled="busyLessonId === item.id"
          @click="$emit('cancel', item)"
          class="self-start rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 sm:self-center cursor-pointer"
        >
          {{ busyLessonId === item.id ? "Visszamondás..." : "Jelentkezés visszamondása" }}
        </button>
      </article>
    </div>
  </section>
</template>

<script>
import { formatDate, formatTimeRange } from "../utils/format";

export default {
  name: "MySchedule",
  props: {
    myLessons: { type: Array, required: true },
    loading: { type: Boolean, default: false },
    busyLessonId: { type: Number, default: null },
  },
  emits: ["cancel", "browse"],
  methods: {
    formatDate,
    formatTimeRange,
  },
};
</script>
