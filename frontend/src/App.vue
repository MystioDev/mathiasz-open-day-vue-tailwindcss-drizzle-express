<script>
import SchoolCrest from "./components/SchoolCrest.vue";
import AuthPanel from "./components/AuthPanel.vue";
import LessonBrowser from "./components/LessonBrowser.vue";
import MySchedule from "./components/MySchedule.vue";
import AdminDashboard from "./components/AdminDashboard.vue";
import { apiRequest, getToken, setToken } from "./utils/api";

export default {
  name: "App",
  components: {
    SchoolCrest,
    AuthPanel,
    LessonBrowser,
    MySchedule,
    AdminDashboard,
  },
  data() {
    return {
      user: null,
      authChecking: true,
      activeTab: "lessons", // 'lessons' | 'schedule' | 'admin'
      lessons: [],
      myLessons: [],
      lessonsLoading: false,
      myLessonsLoading: false,
      busyLessonId: null,
      toasts: [],
    };
  },
  computed: {
    totalAvailableSpots() {
      return this.lessons.reduce((sum, l) => sum + (l.availableSpots || 0), 0);
    },
  },
  async mounted() {
    await this.restoreSession();
  },
  methods: {
    notify({ type = "info", message }) {
      const id = Date.now() + Math.random();
      this.toasts.push({ id, type, message });
      setTimeout(() => {
        this.dismissToast(id);
      }, 4500);
    },
    dismissToast(id) {
      this.toasts = this.toasts.filter((t) => t.id !== id);
    },
    async restoreSession() {
      const token = getToken();
      if (!token) {
        this.authChecking = false;
        return;
      }
      try {
        const data = await apiRequest("/auth/me");
        this.user = data.user;
        this.activeTab = this.user.role === "admin" ? "admin" : "lessons";
        await this.loadData();
      } catch {
        setToken(null);
        this.user = null;
      } finally {
        this.authChecking = false;
      }
    },
    async onAuthenticated(user) {
      this.user = user;
      this.activeTab = user.role === "admin" ? "admin" : "lessons";
      await this.loadData();
    },
    logout() {
      setToken(null);
      this.user = null;
      this.lessons = [];
      this.myLessons = [];
      this.activeTab = "lessons";
      this.notify({ type: "info", message: "Sikeresen kijelentkeztél." });
    },
    async loadData() {
      await Promise.all([this.fetchLessons(), this.fetchMySchedule()]);
    },
    async fetchLessons() {
      this.lessonsLoading = true;
      try {
        this.lessons = await apiRequest("/lessons");
      } catch (err) {
        this.notify({ type: "error", message: err.message });
      } finally {
        this.lessonsLoading = false;
      }
    },
    async fetchMySchedule() {
      if (!this.user) return;
      this.myLessonsLoading = true;
      try {
        this.myLessons = await apiRequest("/registrations/my");
      } catch (err) {
        this.notify({ type: "error", message: err.message });
      } finally {
        this.myLessonsLoading = false;
      }
    },
    async registerForLesson(lesson) {
      this.busyLessonId = lesson.id;
      try {
        const data = await apiRequest("/registrations", {
          method: "POST",
          body: JSON.stringify({ lessonId: lesson.id }),
        });
        this.notify({
          type: "success",
          message: data.message || "Sikeres jelentkezés!",
        });
        await this.loadData();
      } catch (err) {
        this.notify({ type: "error", message: err.message });
        await this.fetchLessons();
      } finally {
        this.busyLessonId = null;
      }
    },
    async cancelRegistration(lesson) {
      this.busyLessonId = lesson.id;
      try {
        const data = await apiRequest(`/registrations/${lesson.id}`, {
          method: "DELETE",
        });
        this.notify({
          type: "success",
          message: data.message || "Jelentkezés visszamondva.",
        });
        await this.loadData();
      } catch (err) {
        this.notify({ type: "error", message: err.message });
      } finally {
        this.busyLessonId = null;
      }
    },
  },
};
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-slate-50 text-slate-800">
    <!-- Toast Notifications -->
    <div
      aria-live="polite"
      class="fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2.5 pointer-events-none px-4 sm:px-0"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="[
          'pointer-events-auto flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg transition',
          toast.type === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
            : toast.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-sky-200 bg-sky-50 text-sky-900',
        ]"
      >
        <span>{{ toast.message }}</span>
        <button
          type="button"
          @click="dismissToast(toast.id)"
          class="shrink-0 text-xs font-bold opacity-60 hover:opacity-100 cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>

    <!-- Top Institutional Bar (matches school homepage top strip) -->
    <div class="bg-slate-800 px-4 py-1.5 text-center text-xs font-medium text-slate-200">
      Siófoki SZC Mathiász János Technikum, Szakképző Iskola és Kollégium • Nyílt Nap
    </div>

    <!-- Main School Header -->
    <header class="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-xs">
      <div class="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <!-- Brand / Crest -->
        <div class="flex items-center gap-3">
          <SchoolCrest class="size-11" />
          <div>
            <h1 class="text-sm font-bold leading-tight text-slate-900 sm:text-base">
              Mathiász János Technikum
            </h1>
            <p class="text-xs font-medium text-emerald-700">
              Nyílt Nap — Óralátogatási Rendszer
            </p>
          </div>
        </div>

        <!-- Navigation & User Controls -->
        <div v-if="user" class="flex flex-wrap items-center gap-2 sm:gap-3">
          <nav aria-label="Fő navigáció" class="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              v-if="user.role === 'admin'"
              type="button"
              @click="activeTab = 'admin'"
              :class="[
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                activeTab === 'admin'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900',
              ]"
            >
              Órák kezelése
            </button>

            <button
              type="button"
              @click="activeTab = 'lessons'"
              :class="[
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                activeTab === 'lessons'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900',
              ]"
            >
              Nyílt órák
            </button>

            <button
              type="button"
              @click="activeTab = 'schedule'"
              :class="[
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                activeTab === 'schedule'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900',
              ]"
            >
              Órarendem
              <span
                v-if="myLessons.length > 0"
                class="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white"
              >
                {{ myLessons.length }}
              </span>
            </button>
          </nav>

          <div class="flex items-center gap-2 border-l border-slate-200 pl-2 sm:pl-3">
            <div class="hidden text-right sm:block">
              <p class="text-xs font-semibold text-slate-800">{{ user.name || user.email }}</p>
              <p class="text-[11px] font-medium text-emerald-700">
                {{ user.role === "admin" ? "Adminisztrátor" : "Látogató" }}
              </p>
            </div>
            <button
              type="button"
              @click="logout"
              class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
            >
              Kijelentkezés
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Warm Cream Hero Banner (inspired by school homepage hero) -->
    <section class="border-b border-amber-200/50 bg-[#FDF3E7]">
      <div class="mx-auto max-w-[1480px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div class="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div class="max-w-2xl">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-2xs border border-emerald-200/70">
              <span class="size-2 rounded-full bg-emerald-500"></span>
              Nyílt Nap Regisztráció
            </span>
            <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Ismerd meg iskolánkat közelebbről!
            </h2>
            <p class="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
              Szeretettel várjuk az érdeklődő általános iskolásokat és szüleiket.
              Jelentkezz előzetesen a meghirdetett nyílt órákra, és állítsd össze saját órarendedet!
            </p>
          </div>

          <!-- Quick Info Cards when logged in -->
          <div v-if="user" class="grid grid-cols-2 gap-3 sm:flex sm:items-center">
            <div class="rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-xs">
              <p class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Meghirdetett órák
              </p>
              <p class="mt-0.5 text-xl font-extrabold text-emerald-700">
                {{ lessons.length }} db
              </p>
            </div>
            <div class="rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-xs">
              <p class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Szabad férőhely
              </p>
              <p class="mt-0.5 text-xl font-extrabold text-slate-900">
                {{ totalAvailableSpots }} fő
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Main Content -->
    <main class="mx-auto w-full max-w-[1480px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <!-- Auth Checking Spinner -->
      <div v-if="authChecking" class="py-16 text-center text-sm text-slate-500">
        Betöltés...
      </div>

      <!-- Unauthenticated: Login / Register -->
      <AuthPanel
        v-else-if="!user"
        @authenticated="onAuthenticated"
        @notify="notify"
      />

      <!-- Authenticated Views -->
      <template v-else>
        <AdminDashboard
          v-if="activeTab === 'admin' && user.role === 'admin'"
          :lessons="lessons"
          @refresh="loadData"
          @notify="notify"
        />

        <LessonBrowser
          v-else-if="activeTab === 'lessons'"
          :lessons="lessons"
          :loading="lessonsLoading"
          :busy-lesson-id="busyLessonId"
          @register="registerForLesson"
          @cancel="cancelRegistration"
          @notify="notify"
        />

        <MySchedule
          v-else-if="activeTab === 'schedule'"
          :my-lessons="myLessons"
          :loading="myLessonsLoading"
          :busy-lesson-id="busyLessonId"
          @cancel="cancelRegistration"
          @browse="activeTab = 'lessons'"
          @notify="notify"
        />
      </template>
    </main>

    <!-- Footer -->
    <footer class="border-t border-slate-200 bg-white">
      <div class="mx-auto flex max-w-[1480px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p>© {{ new Date().getFullYear() }} Mathiász János Technikum — Nyílt Nap Regisztrációs Rendszer</p>
        <p class="text-emerald-700 font-medium">Sikeres felkészülést és jó tanulást kívánunk!</p>
      </div>
    </footer>
  </div>
</template>
