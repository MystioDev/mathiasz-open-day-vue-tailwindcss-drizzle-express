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
          <select
            id="lesson-major"
            v-model="form.major"
            required
            class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 cursor-pointer"
          >
            <option
              v-for="major in schoolMajors"
              :key="major.name"
              :value="major.name"
            >
              {{ major.name }} ({{ major.sector }})
            </option>
            <option :value="generalMajor">{{ generalMajor }}</option>
          </select>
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
          <input
            id="lesson-date"
            v-model="form.date"
            type="date"
            required
            class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label for="lesson-start" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Kezdés *
            </label>
            <input
              id="lesson-start"
              v-model="form.startClock"
              type="time"
              required
              class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>
          <div>
            <label for="lesson-end" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Befejezés *
            </label>
            <input
              id="lesson-end"
              v-model="form.endClock"
              type="time"
              required
              class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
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

    <!-- Existing Lessons Management -->
    <div class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 class="text-lg font-bold text-slate-900">
            Meghirdetett órák ({{ lessons.length }})
          </h3>
          <p class="text-xs text-slate-500">
            Törlés esetén a hozzá tartozó látogatói jelentkezések is automatikusan törlődnek.
          </p>
        </div>
      </div>

      <div v-if="lessons.length === 0" class="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
        Még nincs meghirdetett nyílt óra. Hozz létre egyet a fenti űrlapon!
      </div>

      <div v-else class="mt-5 divide-y divide-slate-100">
        <div
          v-for="lesson in lessons"
          :key="lesson.id"
          class="flex flex-col justify-between gap-4 py-4 first:pt-0 last:pb-0 md:flex-row md:items-center"
        >
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <span
                v-if="lesson.major"
                class="rounded-md bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-800 border border-violet-200/70"
              >
                {{ lesson.major }}
              </span>
              <span class="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-800 border border-sky-200/70">
                {{ lesson.room }}
              </span>
              <span class="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200/70">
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
import { apiRequest } from "../utils/api";
import { formatDate, formatTimeRange, formatDateTimeShort } from "../utils/format";
import { SCHOOL_MAJORS, GENERAL_MAJOR } from "../utils/majors";

function getDefaultDate() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

export default {
  name: "AdminDashboard",
  props: {
    lessons: { type: Array, required: true },
  },
  emits: ["refresh", "notify"],
  data() {
    return {
      roomPresets: ["A1", "B4", "C1", "D2", "Gyakorló Terem"],
      schoolMajors: SCHOOL_MAJORS,
      generalMajor: GENERAL_MAJOR,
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
      attendeesModal: {
        open: false,
        loading: false,
        lesson: null,
        list: [],
      },
    };
  },
  methods: {
    formatDate,
    formatTimeRange,
    formatDateTimeShort,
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
