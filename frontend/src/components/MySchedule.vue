<template>
  <section class="space-y-5">
    <div class="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      <div>
        <div class="flex items-center gap-2">
          <span class="inline-block h-5 w-1.5 rounded-full bg-emerald-600"></span>
          <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">
            Saját órarendem
          </h2>
        </div>
        <p class="mt-1 text-sm text-slate-600">
          Lefoglalt nyílt óráid naptár nézetben. Kattints egy órára a Google / Apple Naptár (.ics) mentéshez vagy a visszamondáshoz.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <MajorSelect
          v-if="availableMajors.length > 1"
          v-model="selectedMajor"
          :options="majorSelectOptions"
          aria-label="Szűrés szak szerint"
          placeholder="Minden szak"
          menu-heading="Szűrés szak szerint"
          show-count
          clearable
        />

        <button
          v-if="filteredLessons.length > 0"
          type="button"
          @click="exportAllSchedule"
          class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
        >
          <svg class="size-4 text-emerald-600" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M10 3.5V12.5M10 12.5L6.75 9.25M10 12.5L13.25 9.25" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M3.5 14V15.5A1.5 1.5 0 0 0 5 17H15A1.5 1.5 0 0 0 16.5 15.5V14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
          Teljes órarend (.ics)
        </button>

        <!-- Calendar / List Display Switcher -->
        <div
          v-if="myLessons.length > 0"
          role="group"
          aria-label="Megjelenítés módja"
          class="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5"
        >
          <button
            type="button"
            :aria-pressed="displayMode === 'calendar'"
            @click="displayMode = 'calendar'"
            :class="[
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
              displayMode === 'calendar'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900',
            ]"
          >
            <svg class="size-3.5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="3" y="4" width="14" height="13" rx="2" stroke="currentColor" stroke-width="1.7" />
              <path d="M3 8H17M7 2.5V5M13 2.5V5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            </svg>
            Naptár
          </button>
          <button
            type="button"
            :aria-pressed="displayMode === 'list'"
            @click="displayMode = 'list'"
            :class="[
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
              displayMode === 'list'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900',
            ]"
          >
            <svg class="size-3.5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 6H16M4 10H16M4 14H16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            </svg>
            Lista
          </button>
        </div>

        <button
          type="button"
          @click="$emit('browse')"
          class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
        >
          + További órák böngészése
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="h-[520px] animate-pulse rounded-2xl border border-slate-200 bg-white"></div>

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

    <!-- Real Calendar View (Default) -->
    <LessonCalendar
      v-else-if="displayMode === 'calendar'"
      :lessons="filteredLessons"
      mode="schedule"
      :busy-lesson-id="busyLessonId"
      @cancel="$emit('cancel', $event)"
      @notify="$emit('notify', $event)"
    />

    <!-- Optional List View -->
    <div v-else class="space-y-3.5">
      <article
        v-for="item in filteredLessons"
        :key="item.id"
        class="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:flex-row lg:items-center"
      >
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-lg border border-amber-200/70 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              {{ formatTimeRange(item.startTime, item.endTime) }}
            </span>
            <span class="rounded-lg border border-sky-200/70 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800">
              Terem: {{ item.room }}
            </span>
            <span
              v-if="item.major"
              class="rounded-lg border border-violet-200/70 bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-800"
            >
              {{ item.major }}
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

        <div class="flex flex-wrap items-center gap-2">
          <a
            :href="googleCalendarUrl(item)"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
          >
            Google Naptár
          </a>
          <button
            type="button"
            @click="exportSingleLesson(item)"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
          >
            Apple Naptár (.ics)
          </button>
          <button
            type="button"
            :disabled="busyLessonId === item.id"
            @click="$emit('cancel', item)"
            class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
          >
            {{ busyLessonId === item.id ? "Visszamondás..." : "Jelentkezés visszamondása" }}
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<script>
import LessonCalendar from "./LessonCalendar.vue";
import MajorSelect from "./MajorSelect.vue";
import { formatDate, formatTimeRange } from "../utils/format";
import { getMajorMeta } from "../utils/majors";
import {
  buildGoogleCalendarUrl,
  downloadLessonIcs,
  downloadScheduleIcs,
} from "../utils/calendarExport";

export default {
  name: "MySchedule",
  components: {
    LessonCalendar,
    MajorSelect,
  },
  props: {
    myLessons: { type: Array, required: true },
    loading: { type: Boolean, default: false },
    busyLessonId: { type: Number, default: null },
  },
  emits: ["cancel", "browse", "notify"],
  data() {
    return {
      selectedMajor: "",
      displayMode: "calendar", // 'calendar' | 'list'
    };
  },
  computed: {
    majorCounts() {
      const counts = {};
      for (const lesson of this.myLessons) {
        const major = (lesson.major || "").trim();
        if (!major) continue;
        counts[major] = (counts[major] || 0) + 1;
      }
      return counts;
    },
    availableMajors() {
      return Object.keys(this.majorCounts).sort((a, b) =>
        a.localeCompare(b, "hu")
      );
    },
    majorSelectOptions() {
      return [
        {
          value: "",
          label: "Minden szak",
          subtitle: "Összes lefoglalt nyílt óra",
          dotClass: "bg-emerald-600",
          count: this.myLessons.length,
        },
        ...this.availableMajors.map((major) => {
          const meta = getMajorMeta(major);
          return {
            value: major,
            label: major,
            subtitle: meta.sector,
            dotClass: meta.dotClass,
            count: this.majorCounts[major] || 0,
          };
        }),
      ];
    },
    filteredLessons() {
      if (!this.selectedMajor) return this.myLessons;
      return this.myLessons.filter(
        (l) => (l.major || "").trim() === this.selectedMajor
      );
    },
  },
  watch: {
    availableMajors(majors) {
      if (this.selectedMajor && !majors.includes(this.selectedMajor)) {
        this.selectedMajor = "";
      }
    },
  },
  methods: {
    formatDate,
    formatTimeRange,
    googleCalendarUrl(lesson) {
      return buildGoogleCalendarUrl(lesson);
    },
    exportSingleLesson(lesson) {
      downloadLessonIcs(lesson);
      this.$emit("notify", {
        type: "success",
        message: `Naptárfájl (.ics) letöltve: ${lesson.subject}`,
      });
    },
    exportAllSchedule() {
      downloadScheduleIcs(this.filteredLessons);
      this.$emit("notify", {
        type: "success",
        message: `A teljes órarend (${this.filteredLessons.length} óra) letöltve .ics fájlként.`,
      });
    },
  },
};
</script>
