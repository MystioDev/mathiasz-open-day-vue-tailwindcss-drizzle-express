<template>
  <div class="mx-auto w-full max-w-md rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
    <!-- Mode Tabs -->
    <div class="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
      <button
        type="button"
        @click="switchMode('login')"
        :class="[
          'rounded-lg py-2 text-sm font-semibold transition cursor-pointer',
          mode === 'login'
            ? 'bg-white text-emerald-700 shadow-xs'
            : 'text-slate-600 hover:text-slate-900',
        ]"
      >
        Bejelentkezés
      </button>
      <button
        type="button"
        @click="switchMode('register')"
        :class="[
          'rounded-lg py-2 text-sm font-semibold transition cursor-pointer',
          mode === 'register'
            ? 'bg-white text-emerald-700 shadow-xs'
            : 'text-slate-600 hover:text-slate-900',
        ]"
      >
        Regisztráció
      </button>
    </div>

    <div class="mt-6">
      <h2 class="text-xl font-bold text-slate-900">
        {{ mode === "login" ? "Üdvözlünk újra!" : "Fiók létrehozása" }}
      </h2>
      <p class="mt-1 text-sm text-slate-500">
        {{
          mode === "login"
            ? "Jelentkezz be a nyílt órák megtekintéséhez és foglalásához."
            : "Regisztrálj látogatóként, hogy lefoglalhasd a számodra érdekes órákat."
        }}
      </p>
    </div>

    <!-- Inline Error Alert -->
    <div
      v-if="errorMessage"
      role="alert"
      class="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
    >
      {{ errorMessage }}
    </div>

    <form @submit.prevent="handleSubmit" class="mt-5 space-y-4">
      <div v-if="mode === 'register'">
        <label for="auth-name" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Teljes név (opcionális)
        </label>
        <input
          id="auth-name"
          v-model="form.name"
          type="text"
          autocomplete="name"
          placeholder="pl. Kiss Anna"
          class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
      </div>

      <div>
        <label for="auth-email" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
          E-mail cím
        </label>
        <input
          id="auth-email"
          v-model="form.email"
          type="email"
          required
          autocomplete="email"
          placeholder="pelda@email.hu"
          class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
      </div>

      <div>
        <label for="auth-password" class="block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Jelszó
        </label>
        <input
          id="auth-password"
          v-model="form.password"
          type="password"
          required
          minlength="6"
          :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
          placeholder="Legalább 6 karakter"
          class="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
      </div>

      <button
        type="submit"
        :disabled="loading"
        class="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
      >
        {{
          loading
            ? "Folyamatban..."
            : mode === "login"
              ? "Bejelentkezés"
              : "Regisztráció"
        }}
      </button>
    </form>

    <!-- Demo quick-fill helper -->
    <div v-if="mode === 'login'" class="mt-6 border-t border-slate-100 pt-4">
      <p class="text-xs font-medium text-slate-500">Gyors tesztelés demo fiókkal:</p>
      <div class="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          @click="fillDemo('visitor')"
          class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
        >
          Látogató demo
        </button>
        <button
          type="button"
          @click="fillDemo('admin')"
          class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
        >
          Admin demo
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { apiRequest, setToken } from "../utils/api";

export default {
  name: "AuthPanel",
  emits: ["authenticated", "notify"],
  data() {
    return {
      mode: "login",
      loading: false,
      errorMessage: "",
      form: {
        name: "",
        email: "",
        password: "",
      },
    };
  },
  methods: {
    switchMode(nextMode) {
      this.mode = nextMode;
      this.errorMessage = "";
    },
    fillDemo(role) {
      this.mode = "login";
      this.errorMessage = "";
      if (role === "admin") {
        this.form.email = "admin@mathiasz.hu";
        this.form.password = "Admin123!";
      } else {
        this.form.email = "latogato@mathiasz.hu";
        this.form.password = "Latogato123!";
      }
    },
    async handleSubmit() {
      this.errorMessage = "";
      this.loading = true;
      try {
        const endpoint =
          this.mode === "login" ? "/auth/login" : "/auth/register";
        const payload =
          this.mode === "login"
            ? { email: this.form.email, password: this.form.password }
            : {
                name: this.form.name,
                email: this.form.email,
                password: this.form.password,
              };

        const data = await apiRequest(endpoint, {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setToken(data.token);
        this.$emit("notify", {
          type: "success",
          message: data.message || "Sikeres bejelentkezés!",
        });
        this.$emit("authenticated", data.user);
      } catch (err) {
        this.errorMessage = err.message;
        this.$emit("notify", { type: "error", message: err.message });
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
