<template>
  <section class="space-y-8">
    <!-- Create Lesson Card -->
    <div class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
      <div class="flex items-center gap-2">
        <span class="inline-block h-5 w-1.5 rounded-full bg-emerald-600"></span>
        <h2 class="text-xl font-bold text-slate-900">
          Új nyílt óra meghirdetése
        </h2>
      </div>
      <p class="mt-1 text-sm text-slate-500">
        A rendszer automatikusan ellenőrzi a teremütközéseket a megadott időpontban.
      </p>

      <!-- Room Conflict / Form Error Alert -->
      <div
        v-if="formError"
        role="alert"
        class="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
      >
        {{ formError }}
      </div>

      <form @submit.prevent="createLesson" class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label for="lesson-subject" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Tantárgy neve *
          </label>
          <input
            id="lesson-subject"
            v-model="form.subject"
            type="text"
            required
            placeholder="pl. Informatika – Python"
            class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>

        <div>
          <label for="lesson-major" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Szak *
          </label>
          <MajorSelect
            id="lesson-major"
            v-model="form.major"
            :options="adminMajorOptions"
            aria-label="Szak kiválasztása"
            menu-heading="Válassz szakot"
            full-width
            class="mt-1.5"
          />
        </div>

        <div>
          <label for="lesson-teacher" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Tanár neve *
          </label>
          <input
            id="lesson-teacher"
            v-model="form.teacher"
            type="text"
            required
            placeholder="pl. Kovács Gábor"
            class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>

        <div>
          <label for="lesson-room" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Terem *
          </label>
          <input
            id="lesson-room"
            v-model="form.room"
            type="text"
            required
            placeholder="pl. A1, C1, Gyakorló Terem"
            class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
          <div class="mt-1.5 flex flex-wrap gap-1.5">
            <button
              v-for="preset in roomPresets"
              :key="preset"
              type="button"
              @click="form.room = preset"
              class="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
            >
              {{ preset }}
            </button>
          </div>
        </div>

        <div>
          <label for="lesson-date" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Dátum *
          </label>
          <DatePicker
            id="lesson-date"
            v-model="form.date"
            :highlighted-dates="existingLessonDateKeys"
            aria-label="Dátum kiválasztása"
            class="mt-1.5"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label for="lesson-start" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Kezdés *
            </label>
            <TimePicker
              id="lesson-start"
              v-model="form.startClock"
              aria-label="Kezdési időpont"
              class="mt-1.5"
            />
          </div>
          <div>
            <label for="lesson-end" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Befejezés *
            </label>
            <TimePicker
              id="lesson-end"
              v-model="form.endClock"
              :reference-start="form.startClock"
              aria-label="Befejezési időpont"
              class="mt-1.5"
            />
          </div>
        </div>

        <div>
          <label for="lesson-capacity" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Kapacitás (fő) *
          </label>
          <input
            id="lesson-capacity"
            v-model.number="form.capacity"
            type="number"
            min="1"
            max="500"
            required
            class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>

        <div class="sm:col-span-2 lg:col-span-3">
          <label for="lesson-desc" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Rövid leírás (opcionális)
          </label>
          <input
            id="lesson-desc"
            v-model="form.description"
            type="text"
            maxlength="500"
            placeholder="Miről szól az óra, kinek ajánlott..."
            class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>

        <div class="sm:col-span-2 lg:col-span-3 flex justify-end pt-1">
          <button
            type="submit"
            :disabled="submitting"
            class="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            {{ submitting ? "Mentés..." : "+ Óra meghirdetése" }}
          </button>
        </div>
      </form>
    </div>

    <!-- Existing Lessons Management (Calendar + List) -->
    <div class="space-y-4">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div class="flex items-center gap-2">
            <span class="inline-block h-5 w-1.5 rounded-full bg-emerald-600"></span>
            <h3 class="text-xl font-bold text-slate-900">
              Meghirdetett órák ({{ filteredLessons.length }})
            </h3>
          </div>
          <p class="mt-1 text-sm text-slate-500">
            Tekintsd át az órákat naptárban vagy listában. Törlés esetén a hozzá tartozó jelentkezések is automatikusan törlődnek.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <input
            v-if="lessons.length > 0"
            v-model="searchQuery"
            type="search"
            placeholder="Keresés tantárgy, szak, tanár, terem..."
            class="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:w-64"
          />

          <MajorSelect
            v-if="lessons.length > 0"
            v-model="filterMajor"
            :options="filterMajorOptions"
            aria-label="Szűrés szak szerint"
            placeholder="Minden szak"
            menu-heading="Szűrés szak szerint"
            show-count
            clearable
          />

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
              Lista
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="lessons.length === 0"
        class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500"
      >
        Még nincs meghirdetett nyílt óra. Hozz létre egyet a fenti űrlapon!
      </div>

      <div
        v-else-if="filteredLessons.length === 0"
        class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500"
      >
        <p>Nincs a szűrésnek megfelelő nyílt óra.</p>
        <button
          type="button"
          @click="resetAdminFilters"
          class="mt-3 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
        >
          Szűrők törlése
        </button>
      </div>

      <!-- Admin Calendar View (Default) -->
      <LessonCalendar
        v-else-if="displayMode === 'calendar'"
        :lessons="filteredLessons"
        mode="admin"
        :busy-lesson-id="deletingId"
        @edit="openEditLesson"
        @attendees="openAttendees"
        @delete="deleteLesson($event.id)"
        @notify="$emit('notify', $event)"
      />

      <!-- Admin List View -->
      <div
        v-else
        class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8"
      >
        <div class="divide-y divide-slate-100">
          <div
            v-for="lesson in filteredLessons"
            :key="lesson.id"
            class="flex flex-col justify-between gap-4 py-4 first:pt-0 last:pb-0 md:flex-row md:items-center"
          >
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span
                  v-if="lesson.major"
                  class="rounded-md border border-violet-200/70 bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-800"
                >
                  {{ lesson.major }}
                </span>
                <span class="rounded-md border border-sky-200/70 bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-800">
                  {{ lesson.room }}
                </span>
                <span class="rounded-md border border-amber-200/70 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                  {{ formatDate(lesson.startTime) }} • {{ formatTimeRange(lesson.startTime, lesson.endTime) }}
                </span>
                <span class="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                  {{ lesson.registeredCount }} / {{ lesson.capacity }} jelentkező
                </span>
              </div>
              <h4 class="text-base font-bold text-slate-900">
                {{ lesson.subject }}
              </h4>
              <p class="text-xs text-slate-600">
                Tanár: {{ lesson.teacher }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                @click="openEditLesson(lesson)"
                class="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 cursor-pointer"
              >
                Szerkesztés
              </button>

              <button
                type="button"
                @click="openAttendees(lesson)"
                class="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
              >
                Résztvevők ({{ lesson.registeredCount }})
              </button>

              <template v-if="confirmDeleteId === lesson.id">
                <button
                  type="button"
                  :disabled="deletingId === lesson.id"
                  @click="deleteLesson(lesson.id)"
                  class="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                >
                  {{ deletingId === lesson.id ? "Törlés..." : "Biztosan törlöm" }}
                </button>
                <button
                  type="button"
                  @click="confirmDeleteId = null"
                  class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Mégse
                </button>
              </template>

              <button
                v-else
                type="button"
                @click="confirmDeleteId = lesson.id"
                class="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
              >
                Törlés
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Lesson Native Dialog -->
    <dialog
      ref="editDialog"
      closedby="any"
      aria-labelledby="edit-lesson-dialog-title"
      @close="onEditDialogClose"
      class="m-auto w-[min(calc(100%-2rem),42rem)] overflow-visible rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl"
    >
      <div v-if="editModal.lessonId" class="p-6 sm:p-7">
        <div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 id="edit-lesson-dialog-title" class="text-lg font-extrabold text-slate-900">
              Nyílt óra szerkesztése
            </h1>
            <p class="mt-0.5 text-xs text-slate-500">
              A mentés előtt a rendszer ellenőrzi a teremütközéseket és a meglévő jelentkezők számát.
            </p>
          </div>
          <button
            type="button"
            @click="closeEditDialog"
            aria-label="Szerkesztés bezárása"
            class="inline-flex size-8 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </div>

        <div
          v-if="editModal.error"
          role="alert"
          class="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {{ editModal.error }}
        </div>

        <form @submit.prevent="saveEditedLesson" class="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label for="edit-lesson-subject" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Tantárgy neve *
            </label>
            <input
              id="edit-lesson-subject"
              v-model="editForm.subject"
              type="text"
              required
              class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <label for="edit-lesson-major" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Szak *
            </label>
            <MajorSelect
              id="edit-lesson-major"
              v-model="editForm.major"
              :options="adminMajorOptions"
              aria-label="Szak kiválasztása"
              menu-heading="Válassz szakot"
              full-width
              class="mt-1.5"
            />
          </div>

          <div>
            <label for="edit-lesson-teacher" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Tanár neve *
            </label>
            <input
              id="edit-lesson-teacher"
              v-model="editForm.teacher"
              type="text"
              required
              class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <label for="edit-lesson-room" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Terem *
            </label>
            <input
              id="edit-lesson-room"
              v-model="editForm.room"
              type="text"
              required
              class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <div class="mt-1.5 flex flex-wrap gap-1.5">
              <button
                v-for="preset in roomPresets"
                :key="preset"
                type="button"
                @click="editForm.room = preset"
                class="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
              >
                {{ preset }}
              </button>
            </div>
          </div>

          <div>
            <label for="edit-lesson-date" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Dátum *
            </label>
            <DatePicker
              id="edit-lesson-date"
              v-model="editForm.date"
              :highlighted-dates="existingLessonDateKeys"
              aria-label="Dátum kiválasztása"
              class="mt-1.5"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="edit-lesson-start" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Kezdés *
              </label>
              <TimePicker
                id="edit-lesson-start"
                v-model="editForm.startClock"
                aria-label="Kezdési időpont"
                class="mt-1.5"
              />
            </div>
            <div>
              <label for="edit-lesson-end" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Befejezés *
              </label>
              <TimePicker
                id="edit-lesson-end"
                v-model="editForm.endClock"
                :reference-start="editForm.startClock"
                aria-label="Befejezési időpont"
                class="mt-1.5"
              />
            </div>
          </div>

          <div>
            <label for="edit-lesson-capacity" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Kapacitás (fő) *
            </label>
            <input
              id="edit-lesson-capacity"
              v-model.number="editForm.capacity"
              type="number"
              :min="Math.max(1, editModal.registeredCount)"
              max="500"
              required
              class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <p v-if="editModal.registeredCount > 0" class="mt-1 text-[11px] text-slate-500">
              Jelenleg {{ editModal.registeredCount }} fő jelentkezett erre az órára.
            </p>
          </div>

          <div class="sm:col-span-2">
            <label for="edit-lesson-desc" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Rövid leírás (opcionális)
            </label>
            <input
              id="edit-lesson-desc"
              v-model="editForm.description"
              type="text"
              maxlength="500"
              placeholder="Miről szól az óra, kinek ajánlott..."
              class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div class="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 sm:col-span-2">
            <button
              type="button"
              @click="closeEditDialog"
              class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
            >
              Mégse
            </button>
            <button
              type="submit"
              :disabled="editModal.saving"
              class="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
            >
              {{ editModal.saving ? "Mentés..." : "Módosítások mentése" }}
            </button>
          </div>
        </form>
      </div>
    </dialog>

    <!-- Attendees Modal -->
    <div
      v-if="attendeesModal.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      @click.self="attendeesModal.open = false"
    >
      <div class="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h3 class="text-lg font-bold text-slate-900">
              {{ attendeesModal.lesson?.subject }}
            </h3>
            <p class="text-xs text-slate-500">
              Terem: {{ attendeesModal.lesson?.room }} •
              {{ formatTimeRange(attendeesModal.lesson?.startTime, attendeesModal.lesson?.endTime) }}
            </p>
          </div>
          <button
            type="button"
            @click="attendeesModal.open = false"
            class="rounded-lg px-2 py-1 text-sm font-semibold text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div class="mt-4 max-h-72 overflow-y-auto">
          <p v-if="attendeesModal.loading" class="py-6 text-center text-sm text-slate-500">
            Betöltés...
          </p>
          <p v-else-if="attendeesModal.list.length === 0" class="py-6 text-center text-sm text-slate-500">
            Még senki nem jelentkezett erre az órára.
          </p>
          <ul v-else class="divide-y divide-slate-100">
            <li
              v-for="person in attendeesModal.list"
              :key="person.id"
              class="flex items-center justify-between py-2.5 text-sm"
            >
              <div>
                <p class="font-semibold text-slate-800">{{ person.name || "Névtelen látogató" }}</p>
                <p class="text-xs text-slate-500">{{ person.email }}</p>
              </div>
              <span class="text-xs text-slate-400">
                {{ formatDateTimeShort(person.registeredAt) }}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import MajorSelect from "./MajorSelect.vue";
import DatePicker from "./DatePicker.vue";
import TimePicker from "./TimePicker.vue";
import LessonCalendar from "./LessonCalendar.vue";
import { apiRequest } from "../utils/api";
import { formatDate, formatTimeRange, formatDateTimeShort, toDateKey } from "../utils/format";
import { SCHOOL_MAJORS, SCHOOL_MAJOR_NAMES, GENERAL_MAJOR, getMajorMeta } from "../utils/majors";

function getDefaultDate() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return toDateKey(d);
}

function toLocalTimeInput(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "09:00";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export default {
  name: "AdminDashboard",
  components: {
    MajorSelect,
    DatePicker,
    TimePicker,
    LessonCalendar,
  },
  props: {
    lessons: { type: Array, required: true },
  },
  emits: ["refresh", "notify"],
  computed: {
    existingLessonDateKeys() {
      const set = new Set();
      for (const lesson of this.lessons) {
        const key = toDateKey(lesson.startTime);
        if (key) set.add(key);
      }
      return Array.from(set);
    },
    adminMajorOptions() {
      return [
        ...this.schoolMajors.map((major) => ({
          value: major.name,
          label: major.name,
          subtitle: major.sector,
          dotClass: major.dotClass,
        })),
        {
          value: this.generalMajor,
          label: this.generalMajor,
          subtitle: "Általános / közismereti óra",
          dotClass: "bg-slate-400",
        },
      ];
    },
    majorCounts() {
      const counts = {};
      for (const lesson of this.lessons) {
        const major = (lesson.major || "").trim();
        if (!major) continue;
        counts[major] = (counts[major] || 0) + 1;
      }
      return counts;
    },
    filterMajorOptions() {
      const extra = Object.keys(this.majorCounts)
        .filter((m) => !SCHOOL_MAJOR_NAMES.includes(m))
        .sort((a, b) => a.localeCompare(b, "hu"));
      const allMajors = [...SCHOOL_MAJOR_NAMES, ...extra];

      return [
        {
          value: "",
          label: "Minden szak",
          subtitle: "Összes meghirdetett nyílt óra",
          dotClass: "bg-emerald-600",
          count: this.lessons.length,
        },
        ...allMajors.map((major) => {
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
        if (this.filterMajor && (lesson.major || "").trim() !== this.filterMajor) {
          return false;
        }
        if (!q) return true;
        return (
          lesson.subject.toLowerCase().includes(q) ||
          (lesson.major || "").toLowerCase().includes(q) ||
          lesson.teacher.toLowerCase().includes(q) ||
          lesson.room.toLowerCase().includes(q) ||
          (lesson.description || "").toLowerCase().includes(q)
        );
      });
    },
  },
  data() {
    return {
      roomPresets: ["A1", "B4", "C1", "D2", "Gyakorló Terem"],
      schoolMajors: SCHOOL_MAJORS,
      generalMajor: GENERAL_MAJOR,
      displayMode: "calendar", // 'calendar' | 'list'
      searchQuery: "",
      filterMajor: "",
      submitting: false,
      deletingId: null,
      confirmDeleteId: null,
      formError: "",
      form: {
        subject: "",
        major: SCHOOL_MAJORS[5].name,
        teacher: "",
        room: "",
        date: getDefaultDate(),
        startClock: "09:00",
        endClock: "09:45",
        capacity: 20,
        description: "",
      },
      editModal: {
        lessonId: null,
        registeredCount: 0,
        saving: false,
        error: "",
      },
      editForm: {
        subject: "",
        major: SCHOOL_MAJORS[5].name,
        teacher: "",
        room: "",
        date: getDefaultDate(),
        startClock: "09:00",
        endClock: "09:45",
        capacity: 20,
        description: "",
      },
      editDialogFallbackCleanup: null,
      attendeesModal: {
        open: false,
        loading: false,
        lesson: null,
        list: [],
      },
    };
  },
  mounted() {
    const dialog = this.$refs.editDialog;
    if (
      dialog &&
      typeof HTMLDialogElement !== "undefined" &&
      !("closedBy" in HTMLDialogElement.prototype)
    ) {
      const isOutside = (e) => {
        if (e.target !== dialog) return false;
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e) => {
        if (pressedOutside && isOutside(e) && dialog.open) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      this.editDialogFallbackCleanup = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }
  },
  beforeUnmount() {
    if (this.editDialogFallbackCleanup) this.editDialogFallbackCleanup();
  },
  methods: {
    formatDate,
    formatTimeRange,
    formatDateTimeShort,
    resetAdminFilters() {
      this.searchQuery = "";
      this.filterMajor = "";
    },
    openEditLesson(lesson) {
      this.editModal = {
        lessonId: lesson.id,
        registeredCount: lesson.registeredCount || 0,
        saving: false,
        error: "",
      };
      this.editForm = {
        subject: lesson.subject || "",
        major: lesson.major || GENERAL_MAJOR,
        teacher: lesson.teacher || "",
        room: lesson.room || "",
        date: toDateKey(lesson.startTime) || getDefaultDate(),
        startClock: toLocalTimeInput(lesson.startTime),
        endClock: toLocalTimeInput(lesson.endTime),
        capacity: lesson.capacity || 20,
        description: lesson.description || "",
      };
      this.$nextTick(() => {
        const dialog = this.$refs.editDialog;
        if (dialog && !dialog.open) {
          dialog.showModal();
        }
      });
    },
    closeEditDialog() {
      const dialog = this.$refs.editDialog;
      if (dialog && dialog.open) {
        dialog.close();
      } else {
        this.editModal.lessonId = null;
      }
    },
    onEditDialogClose() {
      const dialog = this.$refs.editDialog;
      if (dialog) dialog.returnValue = "";
      this.editModal.lessonId = null;
      this.editModal.error = "";
    },
    async saveEditedLesson() {
      if (!this.editModal.lessonId) return;
      this.editModal.error = "";
      this.editModal.saving = true;

      const startIso = `${this.editForm.date}T${this.editForm.startClock}:00`;
      const endIso = `${this.editForm.date}T${this.editForm.endClock}:00`;

      try {
        const data = await apiRequest(`/lessons/${this.editModal.lessonId}`, {
          method: "PUT",
          body: JSON.stringify({
            subject: this.editForm.subject,
            major: this.editForm.major,
            teacher: this.editForm.teacher,
            room: this.editForm.room,
            startTime: startIso,
            endTime: endIso,
            capacity: this.editForm.capacity,
            description: this.editForm.description,
          }),
        });

        this.$emit("notify", {
          type: "success",
          message: data.message || "Óra sikeresen frissítve!",
        });
        this.closeEditDialog();
        this.$emit("refresh");
      } catch (err) {
        this.editModal.error = err.message;
        this.$emit("notify", { type: "error", message: err.message });
      } finally {
        this.editModal.saving = false;
      }
    },
    async createLesson() {
      this.formError = "";
      const startIso = `${this.form.date}T${this.form.startClock}:00`;
      const endIso = `${this.form.date}T${this.form.endClock}:00`;

      this.submitting = true;
      try {
        const data = await apiRequest("/lessons", {
          method: "POST",
          body: JSON.stringify({
            subject: this.form.subject,
            major: this.form.major,
            teacher: this.form.teacher,
            room: this.form.room,
            startTime: startIso,
            endTime: endIso,
            capacity: this.form.capacity,
            description: this.form.description,
          }),
        });

        this.$emit("notify", {
          type: "success",
          message: data.message || "Óra sikeresen létrehozva!",
        });
        this.form.subject = "";
        this.form.teacher = "";
        this.form.description = "";
        this.$emit("refresh");
      } catch (err) {
        this.formError = err.message;
        this.$emit("notify", { type: "error", message: err.message });
      } finally {
        this.submitting = false;
      }
    },
    async deleteLesson(lessonId) {
      this.deletingId = lessonId;
      try {
        const data = await apiRequest(`/lessons/${lessonId}`, {
          method: "DELETE",
        });
        this.confirmDeleteId = null;
        this.$emit("notify", {
          type: "success",
          message: data.message || "Óra törölve.",
        });
        this.$emit("refresh");
      } catch (err) {
        this.$emit("notify", { type: "error", message: err.message });
      } finally {
        this.deletingId = null;
      }
    },
    async openAttendees(lesson) {
      this.attendeesModal = {
        open: true,
        loading: true,
        lesson,
        list: [],
      };
      try {
        const rows = await apiRequest(`/lessons/${lesson.id}/registrations`);
        this.attendeesModal.list = rows;
      } catch (err) {
        this.$emit("notify", { type: "error", message: err.message });
        this.attendeesModal.open = false;
      } finally {
        this.attendeesModal.loading = false;
      }
    },
  },
};
</script>
