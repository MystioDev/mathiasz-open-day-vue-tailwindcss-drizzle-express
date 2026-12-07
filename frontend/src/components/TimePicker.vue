<template>
  <div ref="root" class="relative w-full">
    <!-- Trigger Button -->
    <button
      :id="id || undefined"
      ref="trigger"
      type="button"
      aria-haspopup="dialog"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-label="ariaLabel || 'Időpont kiválasztása'"
      @click="toggle"
      @keydown="onTriggerKeydown"
      :class="[
        'group flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm transition cursor-pointer focus:outline-none',
        isOpen
          ? 'border-emerald-600 ring-2 ring-emerald-600/20 shadow-xs'
          : 'border-slate-300 hover:border-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20',
      ]"
    >
      <span class="flex min-w-0 items-center gap-2">
        <svg
          :class="[
            'size-4 shrink-0 transition-colors',
            isOpen ? 'text-emerald-600' : 'text-amber-600/85 group-hover:text-emerald-600',
          ]"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M10 5.5V10L13 11.5M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span class="font-semibold tabular-nums text-slate-900">
          {{ displayTime }}
        </span>
      </span>

      <svg
        :class="[
          'size-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:text-slate-600',
          isOpen ? 'rotate-180 text-emerald-600' : '',
        ]"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5.5 7.75L10 12.25L14.5 7.75"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <!-- Custom Branded 24-Hour Time Picker Popover -->
    <Transition name="dropdown-panel">
      <div
        v-if="isOpen"
        ref="panel"
        role="dialog"
        aria-label="Időpontválasztó"
        @keydown="onPanelKeydown"
        :class="[
          'absolute z-50 w-64 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl ring-1 ring-slate-900/5',
          openUpward ? 'bottom-full mb-2' : 'top-full mt-2',
          alignRight ? 'right-0' : 'left-0',
        ]"
      >
        <!-- Header with Live Preview -->
        <div class="flex items-center justify-between border-b border-slate-100 bg-slate-50/85 px-3.5 py-2.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Időpont (24 órás)
          </span>
          <span class="rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-extrabold tabular-nums text-emerald-800 border border-emerald-200/70">
            {{ displayTime }}
          </span>
        </div>

        <!-- Quick Duration Presets (when referenceStart is provided, e.g., Befejezés) -->
        <div
          v-if="referenceStart"
          class="flex items-center gap-1.5 border-b border-slate-100 bg-white px-3 py-2"
        >
          <span class="text-[11px] font-medium text-slate-400">Hossz:</span>
          <button
            v-for="mins in [45, 60, 90]"
            :key="mins"
            type="button"
            @click="applyDurationFromReference(mins)"
            class="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
          >
            +{{ mins }} p
          </button>
        </div>

        <!-- Hour & Minute Scroll Columns -->
        <div class="grid grid-cols-2 divide-x divide-slate-100 p-2">
          <!-- Hours Column -->
          <div class="pr-1.5">
            <p class="mb-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Óra
            </p>
            <div ref="hourList" class="max-h-48 space-y-0.5 overflow-y-auto pr-0.5">
              <button
                v-for="hour in hours"
                :key="hour"
                type="button"
                :data-hour="hour"
                @click="selectHour(hour)"
                :class="[
                  'flex w-full items-center justify-center rounded-xl py-1.5 text-xs font-semibold tabular-nums transition cursor-pointer',
                  hour === parsedHour
                    ? 'bg-emerald-600 font-bold text-white shadow-2xs'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800',
                ]"
              >
                {{ pad(hour) }}
              </button>
            </div>
          </div>

          <!-- Minutes Column -->
          <div class="pl-1.5">
            <p class="mb-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Perc
            </p>
            <div ref="minuteList" class="max-h-48 space-y-0.5 overflow-y-auto pr-0.5">
              <button
                v-for="minute in minutes"
                :key="minute"
                type="button"
                :data-minute="minute"
                @click="selectMinute(minute)"
                :class="[
                  'flex w-full items-center justify-center rounded-xl py-1.5 text-xs font-semibold tabular-nums transition cursor-pointer',
                  minute === parsedMinute
                    ? 'bg-emerald-600 font-bold text-white shadow-2xs'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800',
                ]"
              >
                {{ pad(minute) }}
              </button>
            </div>
          </div>
        </div>

        <!-- Quick School Bell Times + Done Button -->
        <div class="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-3 py-2">
          <div class="flex flex-wrap gap-1">
            <button
              v-for="preset in quickTimes"
              :key="preset"
              type="button"
              @click="selectFullTime(preset)"
              class="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
            >
              {{ preset }}
            </button>
          </div>
          <button
            type="button"
            @click="closeAndFocus"
            class="shrink-0 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
          >
            Kész
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script>
export default {
  name: "TimePicker",
  props: {
    modelValue: { type: String, default: "09:00" }, // HH:MM
    id: { type: String, default: "" },
    ariaLabel: { type: String, default: "" },
    referenceStart: { type: String, default: "" }, // Optional HH:MM for +45/+60/+90m shortcuts
  },
  emits: ["update:modelValue"],
  data() {
    return {
      isOpen: false,
      openUpward: false,
      alignRight: false,
      hours: Array.from({ length: 16 }, (_, i) => i + 7), // 07..22
      minutes: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55],
      quickTimes: ["08:00", "08:30", "09:00", "10:00"],
    };
  },
  computed: {
    parsedHour() {
      const [h] = String(this.modelValue || "09:00").split(":").map(Number);
      return Number.isFinite(h) ? Math.min(23, Math.max(0, h)) : 9;
    },
    parsedMinute() {
      const [, m] = String(this.modelValue || "09:00").split(":").map(Number);
      return Number.isFinite(m) ? Math.min(59, Math.max(0, m)) : 0;
    },
    displayTime() {
      return `${this.pad(this.parsedHour)}:${this.pad(this.parsedMinute)}`;
    },
  },
  mounted() {
    document.addEventListener("pointerdown", this.onDocumentPointerDown);
    window.addEventListener("resize", this.close);
  },
  beforeUnmount() {
    document.removeEventListener("pointerdown", this.onDocumentPointerDown);
    window.removeEventListener("resize", this.close);
  },
  methods: {
    pad(n) {
      return String(n).padStart(2, "0");
    },
    toggle() {
      if (this.isOpen) {
        this.close();
      } else {
        this.open();
      }
    },
    open() {
      this.computePlacement();
      this.isOpen = true;
      this.$nextTick(() => {
        this.scrollSelectedIntoView();
      });
    },
    close() {
      this.isOpen = false;
    },
    closeAndFocus() {
      this.close();
      this.$refs.trigger?.focus();
    },
    computePlacement() {
      const trigger = this.$refs.trigger;
      if (!trigger || typeof window === "undefined") return;
      const rect = trigger.getBoundingClientRect();
      const estimatedHeight = 320;
      const estimatedWidth = 256;
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      this.openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
      this.alignRight = rect.left + estimatedWidth > window.innerWidth - 16;
    },
    scrollSelectedIntoView() {
      const hourBtn = this.$refs.hourList?.querySelector(`[data-hour="${this.parsedHour}"]`);
      if (hourBtn && typeof hourBtn.scrollIntoView === "function") {
        hourBtn.scrollIntoView({ block: "center" });
      }
      const nearestMinute = this.minutes.reduce((prev, curr) =>
        Math.abs(curr - this.parsedMinute) < Math.abs(prev - this.parsedMinute) ? curr : prev
      );
      const minBtn = this.$refs.minuteList?.querySelector(`[data-minute="${nearestMinute}"]`);
      if (minBtn && typeof minBtn.scrollIntoView === "function") {
        minBtn.scrollIntoView({ block: "center" });
      }
    },
    selectHour(hour) {
      this.$emit("update:modelValue", `${this.pad(hour)}:${this.pad(this.parsedMinute)}`);
    },
    selectMinute(minute) {
      this.$emit("update:modelValue", `${this.pad(this.parsedHour)}:${this.pad(minute)}`);
    },
    selectFullTime(val) {
      this.$emit("update:modelValue", val);
      this.closeAndFocus();
    },
    applyDurationFromReference(addMinutes) {
      const [h, m] = String(this.referenceStart || "09:00").split(":").map(Number);
      if (!Number.isFinite(h) || !Number.isFinite(m)) return;
      const total = Math.min(23 * 60 + 55, h * 60 + m + addMinutes);
      const nextH = Math.floor(total / 60);
      const nextM = total % 60;
      this.$emit("update:modelValue", `${this.pad(nextH)}:${this.pad(nextM)}`);
      this.closeAndFocus();
    },
    onDocumentPointerDown(e) {
      if (!this.isOpen) return;
      const root = this.$refs.root;
      if (root && !root.contains(e.target)) {
        this.close();
      }
    },
    onTriggerKeydown(e) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        this.toggle();
      } else if (e.key === "Escape" && this.isOpen) {
        e.preventDefault();
        this.close();
      }
    },
    onPanelKeydown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        this.closeAndFocus();
      }
    },
  },
};
</script>
