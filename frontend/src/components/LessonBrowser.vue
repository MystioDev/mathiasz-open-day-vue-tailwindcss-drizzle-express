<template>
  <section class="space-y-5">
    <!-- Section Header + Search / Szak Filter / Display Toggle -->
    <div class="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      <div>
        <div class="flex items-center gap-2">
          <span class="inline-block h-5 w-1.5 rounded-full bg-emerald-600"></span>
          <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">
            Meghirdetett nyílt órák
          </h2>
        </div>
        <p class="mt-1 text-sm text-slate-600">
          Szűrj szak szerint, válassz órát a naptárban a jelentkezéshez, vagy mentsd el saját Google / Apple Naptáradba (.ics).
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Keresés tantárgy, szak, tanár, terem..."
          class="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:w-64"
        />

        <!-- Szak Custom Dropdown Filter -->
        <MajorSelect
          v-model="selectedMajor"
          :options="majorSelectOptions"
          aria-label="Szűrés szak szerint"
          placeholder="Minden szak"
          menu-heading="Szűrés szak szerint"
          show-count
          clearable
        />

        <label class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
          <input
            v-model="onlyAvailable"
            type="checkbox"
            class="size-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
          />
          Csak szabad helyek
        </label>

        <!-- Calendar / List Display Switcher -->
        <div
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
            Kártyák
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Szak Filter Chips -->
    <div
      v-if="!loading && availableMajors.length > 0"
      class="flex flex-wrap items-center gap-2"
    >
      <span class="text-xs font-semibold text-slate-500">Szakok:</span>
      <button
        type="button"
        @click="selectedMajor = ''"
        :class="[
          'rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer',
          selectedMajor === ''
            ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
            : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700',
        ]"
      >
        Összes ({{ lessons.length }})
      </button>
      <button
        v-for="major in availableMajors"
        :key="major"
        type="button"
        @click="selectedMajor = selectedMajor === major ? '' : major"
        :class="[
          'rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer',
          selectedMajor === major
            ? 'border-violet-600 bg-violet-600 text-white shadow-2xs'
            : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800',
        ]"
      >
        {{ major }} ({{ majorCounts[major] || 0 }})
      </button>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="h-[560px] animate-pulse rounded-2xl border border-slate-200 bg-white p-5"></div>

    <!-- Empty state -->
    <div
      v-else-if="filteredLessons.length === 0"
      class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"
    >
      <p class="text-base font-semibold text-slate-800">
        Nincs a szűrésnek megfelelő nyílt óra.
      </p>
      <p class="mt-1 text-sm text-slate-500">
        Próbálj meg más keresőszót vagy válassz másik szakot.
      </p>
      <button
        v-if="searchQuery || selectedMajor || onlyAvailable"
        type="button"
        @click="resetFilters"
        class="mt-4 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
      >
        Szűrők törlése
      </button>
    </div>

    <!-- Real Calendar View (Default) -->
    <LessonCalendar
      v-else-if="displayMode === 'calendar'"
      :lessons="filteredLessons"
      mode="browse"
      :busy-lesson-id="busyLessonId"
      @register="$emit('register', $event)"
      @cancel="$emit('cancel', $event)"
      @notify="$emit('notify', $event)"
    />

    <!-- Optional Cards View -->
    <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <article
        v-for="lesson in filteredLessons"
        :key="lesson.id"
        :class="[
          'flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-xs transition',
          lesson.isRegistered
            ? 'border-emerald-400 ring-1 ring-emerald-500/20'
            : 'border-slate-200/90 hover:border-emerald-300',
        ]"
      >
        <div>
          <!-- Top badges: Time, Room & Szak -->
          <div class="flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center rounded-lg border border-amber-200/70 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              {{ formatTimeRange(lesson.startTime, lesson.endTime) }}
            </span>
            <span class="inline-flex items-center rounded-lg border border-sky-200/70 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800">
              Terem: {{ lesson.room }}
            </span>
            <span
              v-if="lesson.major"
              class="inline-flex items-center rounded-lg border border-violet-200/70 bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-800"
            >
              {{ lesson.major }}
            </span>
          </div>

          <!-- Date -->
          <p class="mt-3 text-xs font-medium text-slate-500">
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

          <!-- Calendar Export Row -->
          <div class="mt-3 grid grid-cols-2 gap-1.5">
            <a
              :href="googleCalendarUrl(lesson)"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
            >
              Google Naptár
            </a>
            <button
              type="button"
              @click="exportLesson(lesson)"
              class="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
            >
              Apple (.ics)
            </button>
          </div>

          <!-- Action Buttons -->
          <div class="mt-3">
            <div v-if="lesson.isRegistered" class="flex items-center gap-2">
              <span class="inline-flex flex-1 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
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
import LessonCalendar from "./LessonCalendar.vue";
import MajorSelect from "./MajorSelect.vue";
import { formatDate, formatTimeRange } from "../utils/format";
import { buildGoogleCalendarUrl, downloadLessonIcs } from "../utils/calendarExport";
import { SCHOOL_MAJOR_NAMES, getMajorMeta } from "../utils/majors";

export default {
  name: "LessonBrowser",
  components: {
    LessonCalendar,
    MajorSelect,
  },
  props: {
    lessons: { type: Array, required: true },
    loading: { type: Boolean, default: false },
    busyLessonId: { type: Number, default: null },
  },
  emits: ["register", "cancel", "notify"],
  data() {
    return {
      searchQuery: "",
      selectedMajor: "",
      onlyAvailable: false,
      displayMode: "calendar", // 'calendar' | 'list'
    };
  },
  computed: {
    majorCounts() {
      const counts = {};
      for (const lesson of this.lessons) {
        const major = (lesson.major || "").trim();
        if (!major) continue;
        counts[major] = (counts[major] || 0) + 1;
      }
      return counts;
    },
    availableMajors() {
      // Always show all official school majors first, plus any additional major values present in lessons
      const extra = Object.keys(this.majorCounts)
        .filter((m) => !SCHOOL_MAJOR_NAMES.includes(m))
        .sort((a, b) => a.localeCompare(b, "hu"));
      return [...SCHOOL_MAJOR_NAMES, ...extra];
    },
    majorSelectOptions() {
      return [
        {
          value: "",
          label: "Minden szak",
          subtitle: "Összes meghirdetett nyílt óra",
          dotClass: "bg-emerald-600",
          count: this.lessons.length,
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
      const q = this.searchQuery.trim().toLowerCase();
      return this.lessons.filter((lesson) => {
        if (this.onlyAvailable && lesson.availableSpots <= 0) return false;
        if (this.selectedMajor && (lesson.major || "").trim() !== this.selectedMajor) {
          return false;
        }
        if (!q) return true;
        return (
          lesson.subject.toLowerCase().includes(q) ||
          (lesson.major || "").toLowerCase().includes(q) ||
          lesson.teacher.toLowerCase().includes(q) ||
          lesson.room.toLowerCase().includes(q)
        );
      });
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
    exportLesson(lesson) {
      downloadLessonIcs(lesson);
      this.$emit("notify", {
        type: "success",
        message: `Naptárfájl (.ics) letöltve: ${lesson.subject}`,
      });
    },
    resetFilters() {
      this.searchQuery = "";
      this.selectedMajor = "";
      this.onlyAvailable = false;
    },
  },
};
</script>
