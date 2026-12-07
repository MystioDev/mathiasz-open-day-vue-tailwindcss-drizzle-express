<template>
  <div ref="root" class="relative w-full">
    <!-- Trigger Button -->
    <button
      :id="id || undefined"
      ref="trigger"
      type="button"
      aria-haspopup="dialog"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-label="ariaLabel || 'Dátum kiválasztása'"
      @click="toggle"
      @keydown="onTriggerKeydown"
      :class="[
        'group flex w-full items-center justify-between gap-2.5 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm transition cursor-pointer focus:outline-none',
        isOpen
          ? 'border-emerald-600 ring-2 ring-emerald-600/20 shadow-xs'
          : 'border-slate-300 hover:border-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20',
      ]"
    >
      <span class="flex min-w-0 items-center gap-2.5">
        <svg
          :class="[
            'size-4 shrink-0 transition-colors',
            isOpen ? 'text-emerald-600' : 'text-emerald-600/80 group-hover:text-emerald-600',
          ]"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="14" height="13" rx="2.5" stroke="currentColor" stroke-width="1.7" />
          <path d="M3 8H17M7 2.5V5M13 2.5V5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
        </svg>
        <span
          :class="[
            'truncate',
            modelValue ? 'font-semibold capitalize text-slate-900' : 'font-medium text-slate-400',
          ]"
        >
          {{ formattedValue || placeholder }}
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

    <!-- Custom Branded Calendar Popover -->
    <Transition name="dropdown-panel">
      <div
        v-if="isOpen"
        ref="panel"
        role="dialog"
        aria-label="Naptár dátumválasztó"
        @keydown="onPanelKeydown"
        :class="[
          'absolute z-50 w-[min(calc(100vw-2rem),20rem)] overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl ring-1 ring-slate-900/5',
          openUpward ? 'bottom-full mb-2' : 'top-full mt-2',
          alignRight ? 'right-0' : 'left-0',
        ]"
      >
        <!-- Month / Year Navigation Header -->
        <div class="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-3.5 py-3">
          <button
            type="button"
            @click="shiftMonth(-1)"
            aria-label="Előző hónap"
            class="inline-flex size-8 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
          >
            <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <span class="text-sm font-bold capitalize text-slate-900">
            {{ viewMonthLabel }}
          </span>

          <button
            type="button"
            @click="shiftMonth(1)"
            aria-label="Következő hónap"
            class="inline-flex size-8 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
          >
            <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <!-- Calendar Body -->
        <div class="p-3">
          <!-- Hungarian Monday-First Weekdays -->
          <div class="mb-1.5 grid grid-cols-7 text-center">
            <span
              v-for="(day, idx) in weekdaysShort"
              :key="day"
              :class="[
                'py-1 text-[11px] font-bold uppercase tracking-wide',
                idx >= 5 ? 'text-slate-400' : 'text-slate-500',
              ]"
            >
              {{ day }}
            </span>
          </div>

          <!-- Days Grid -->
          <div class="grid grid-cols-7 gap-1">
            <button
              v-for="cell in monthCells"
              :key="cell.dateKey"
              type="button"
              @click="selectDate(cell.dateKey)"
              :aria-label="formatDate(cell.date)"
              :aria-pressed="cell.dateKey === modelValue ? 'true' : 'false'"
              :class="[
                'relative flex h-9 flex-col items-center justify-center rounded-xl text-xs tabular-nums transition cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600',
                cell.dateKey === modelValue
                  ? 'bg-emerald-600 font-bold text-white shadow-xs hover:bg-emerald-700'
                  : cell.isToday
                    ? 'bg-emerald-50 font-bold text-emerald-800 ring-1 ring-emerald-400 hover:bg-emerald-100'
                    : cell.isCurrentMonth
                      ? cell.isWeekend
                        ? 'font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                        : 'font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-800'
                      : 'font-normal text-slate-300 hover:bg-slate-50 hover:text-slate-500',
              ]"
            >
              <span>{{ cell.dayNumber }}</span>
              <span
                v-if="highlightedDateSet.has(cell.dateKey)"
                :class="[
                  'mt-0.5 size-1 rounded-full',
                  cell.dateKey === modelValue ? 'bg-white' : 'bg-emerald-500',
                ]"
                aria-hidden="true"
              ></span>
            </button>
          </div>
        </div>

        <!-- Quick Actions Footer -->
        <div class="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              @click="pickOffsetDays(0)"
              class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
            >
              Ma
            </button>
            <button
              type="button"
              @click="pickOffsetDays(7)"
              class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
            >
              +1 hét
            </button>
          </div>

          <span class="text-[11px] font-medium tabular-nums text-slate-400">
            {{ modelValue }}
          </span>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script>
import { formatDate, toDateKey, fromDateKey } from "../utils/format";
import {
  HU_WEEKDAYS_SHORT,
  startOfDay,
  addDays,
  getMonthGrid,
} from "../utils/calendarLayout";

export default {
  name: "DatePicker",
  props: {
    modelValue: { type: String, default: "" }, // YYYY-MM-DD
    id: { type: String, default: "" },
    ariaLabel: { type: String, default: "" },
    placeholder: { type: String, default: "Válassz dátumot..." },
    highlightedDates: { type: Array, default: () => [] },
  },
  emits: ["update:modelValue"],
  data() {
    const initial = this.modelValue ? fromDateKey(this.modelValue) : startOfDay(new Date());
    return {
      isOpen: false,
      openUpward: false,
      alignRight: false,
      viewYear: initial.getFullYear(),
      viewMonth: initial.getMonth(),
      weekdaysShort: HU_WEEKDAYS_SHORT,
    };
  },
  computed: {
    formattedValue() {
      if (!this.modelValue) return "";
      const date = fromDateKey(this.modelValue);
      return formatDate(date);
    },
    viewDate() {
      return new Date(this.viewYear, this.viewMonth, 1);
    },
    viewMonthLabel() {
      return this.viewDate.toLocaleDateString("hu-HU", {
        year: "numeric",
        month: "long",
      });
    },
    monthCells() {
      return getMonthGrid(this.viewDate);
    },
    highlightedDateSet() {
      return new Set(this.highlightedDates || []);
    },
  },
  watch: {
    modelValue(newVal) {
      if (!newVal) return;
      const d = fromDateKey(newVal);
      if (!Number.isNaN(d.getTime())) {
        this.viewYear = d.getFullYear();
        this.viewMonth = d.getMonth();
      }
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
    formatDate,
    toggle() {
      if (this.isOpen) {
        this.close();
      } else {
        this.open();
      }
    },
    open() {
      if (this.modelValue) {
        const d = fromDateKey(this.modelValue);
        if (!Number.isNaN(d.getTime())) {
          this.viewYear = d.getFullYear();
          this.viewMonth = d.getMonth();
        }
      }
      this.computePlacement();
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
    },
    computePlacement() {
      const trigger = this.$refs.trigger;
      if (!trigger || typeof window === "undefined") return;
      const rect = trigger.getBoundingClientRect();
      const estimatedHeight = 360;
      const estimatedWidth = Math.min(window.innerWidth - 32, 320);
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      this.openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
      this.alignRight = rect.left + estimatedWidth > window.innerWidth - 16;
    },
    shiftMonth(delta) {
      const next = new Date(this.viewYear, this.viewMonth + delta, 1);
      this.viewYear = next.getFullYear();
      this.viewMonth = next.getMonth();
    },
    selectDate(dateKey) {
      this.$emit("update:modelValue", dateKey);
      this.close();
      this.$refs.trigger?.focus();
    },
    pickOffsetDays(offset) {
      const target = addDays(new Date(), offset);
      this.selectDate(toDateKey(target));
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
        this.close();
        this.$refs.trigger?.focus();
      }
    },
  },
};
</script>
