<template>
  <div
    ref="root"
    :class="['relative', fullWidth ? 'w-full' : 'w-full sm:w-auto']"
  >
    <!-- Trigger Button -->
    <button
      :id="id || undefined"
      ref="trigger"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-controls="listboxId"
      :aria-label="ariaLabel || undefined"
      :aria-activedescendant="isOpen && activeOptionId ? activeOptionId : undefined"
      @click="toggle"
      @keydown="onTriggerKeydown"
      :class="[
        'group flex items-center justify-between gap-2.5 rounded-xl border bg-white text-left transition cursor-pointer focus:outline-none',
        fullWidth ? 'w-full px-3.5 py-2.5 text-sm' : 'w-full px-3.5 py-2 text-sm sm:min-w-[14.5rem] sm:max-w-[20rem]',
        isOpen
          ? 'border-emerald-600 ring-2 ring-emerald-600/20 shadow-xs'
          : 'border-slate-300 hover:border-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20',
      ]"
    >
      <span class="flex min-w-0 items-center gap-2.5">
        <span
          :class="[
            'size-2.5 shrink-0 rounded-full ring-2 ring-white shadow-2xs',
            selectedOption?.dotClass || 'bg-emerald-600',
          ]"
          aria-hidden="true"
        ></span>
        <span
          :class="[
            'truncate',
            selectedOption && selectedOption.value !== ''
              ? 'font-semibold text-slate-900'
              : 'font-medium text-slate-700',
          ]"
        >
          {{ selectedOption ? selectedOption.label : placeholder }}
        </span>
      </span>

      <span class="flex shrink-0 items-center gap-1.5">
        <span
          v-if="showCount && selectedOption && typeof selectedOption.count === 'number'"
          class="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-600"
        >
          {{ selectedOption.count }}
        </span>
        <svg
          :class="[
            'size-4 text-slate-400 transition-transform duration-200 group-hover:text-slate-600',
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
      </span>
    </button>

    <!-- Custom Branded Dropdown Menu -->
    <Transition name="dropdown-panel">
      <div
        v-if="isOpen"
        ref="panel"
        :class="[
          'absolute z-50 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl ring-1 ring-slate-900/5',
          openUpward ? 'bottom-full mb-2' : 'top-full mt-2',
          alignRight ? 'right-0' : 'left-0',
          fullWidth ? 'w-full min-w-[18rem]' : 'w-[min(calc(100vw-2rem),24rem)]',
        ]"
      >
        <!-- Optional Header Strip -->
        <div
          v-if="menuHeading"
          class="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-3.5 py-2"
        >
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {{ menuHeading }}
          </span>
          <button
            v-if="clearable && modelValue"
            type="button"
            @click="selectValue('')"
            class="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            Szűrés törlése
          </button>
        </div>

        <ul
          :id="listboxId"
          ref="listbox"
          role="listbox"
          :aria-label="ariaLabel || menuHeading || 'Opciók'"
          class="max-h-80 space-y-0.5 overflow-y-auto p-1.5"
        >
          <li
            v-for="(opt, idx) in options"
            :key="opt.value === '' ? '__all__' : opt.value"
            :id="`${listboxId}-opt-${idx}`"
            role="option"
            :aria-selected="opt.value === modelValue ? 'true' : 'false'"
            @mouseenter="highlightedIndex = idx"
            @mousedown.prevent="selectValue(opt.value)"
            :class="[
              'flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition cursor-pointer select-none',
              opt.value === modelValue
                ? 'bg-emerald-50/95 text-emerald-950 ring-1 ring-emerald-200/80'
                : highlightedIndex === idx
                  ? 'bg-slate-100/90 text-slate-900'
                  : 'text-slate-700 hover:bg-slate-50',
            ]"
          >
            <div class="flex min-w-0 items-start gap-2.5">
              <span
                :class="[
                  'mt-1.5 size-2.5 shrink-0 rounded-full',
                  opt.dotClass || 'bg-slate-400',
                ]"
                aria-hidden="true"
              ></span>
              <div class="min-w-0">
                <p
                  :class="[
                    'text-sm leading-snug',
                    opt.value === modelValue
                      ? 'font-bold text-emerald-950'
                      : 'font-medium text-slate-900',
                  ]"
                >
                  {{ opt.label }}
                </p>
                <p
                  v-if="opt.subtitle"
                  :class="[
                    'mt-0.5 text-[11px] leading-tight',
                    opt.value === modelValue ? 'text-emerald-700/90' : 'text-slate-500',
                  ]"
                >
                  {{ opt.subtitle }}
                </p>
              </div>
            </div>

            <div class="flex shrink-0 items-center gap-2">
              <span
                v-if="showCount && typeof opt.count === 'number'"
                :class="[
                  'rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums',
                  opt.value === modelValue
                    ? 'bg-emerald-600 text-white'
                    : opt.count > 0
                      ? 'bg-slate-100 text-slate-700'
                      : 'bg-slate-100/70 text-slate-400',
                ]"
              >
                {{ opt.count }}
              </span>

              <span
                v-if="opt.value === modelValue"
                class="inline-flex size-5 items-center justify-center rounded-full bg-emerald-600 text-white"
                aria-hidden="true"
              >
                <svg class="size-3" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3.5 8.5L6.5 11.5L12.5 5"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
            </div>
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>

<script>
let selectCounter = 0;

export default {
  name: "MajorSelect",
  props: {
    modelValue: { type: String, default: "" },
    options: { type: Array, required: true },
    id: { type: String, default: "" },
    ariaLabel: { type: String, default: "" },
    placeholder: { type: String, default: "Válassz szakot..." },
    menuHeading: { type: String, default: "Szakok" },
    showCount: { type: Boolean, default: false },
    clearable: { type: Boolean, default: false },
    fullWidth: { type: Boolean, default: false },
  },
  emits: ["update:modelValue"],
  data() {
    selectCounter += 1;
    return {
      listboxId: `major-select-listbox-${selectCounter}`,
      isOpen: false,
      highlightedIndex: -1,
      openUpward: false,
      alignRight: false,
    };
  },
  computed: {
    selectedOption() {
      return this.options.find((opt) => opt.value === this.modelValue) || null;
    },
    activeOptionId() {
      if (this.highlightedIndex < 0) return "";
      return `${this.listboxId}-opt-${this.highlightedIndex}`;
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
    toggle() {
      if (this.isOpen) {
        this.close();
      } else {
        this.open();
      }
    },
    open() {
      this.computePlacement();
      const currentIdx = this.options.findIndex((o) => o.value === this.modelValue);
      this.highlightedIndex = currentIdx >= 0 ? currentIdx : 0;
      this.isOpen = true;
      this.$nextTick(() => {
        this.scrollHighlightedIntoView();
      });
    },
    close() {
      this.isOpen = false;
    },
    computePlacement() {
      const trigger = this.$refs.trigger;
      if (!trigger || typeof window === "undefined") return;
      const rect = trigger.getBoundingClientRect();
      const estimatedHeight = 360;
      const estimatedWidth = this.fullWidth ? rect.width : Math.min(window.innerWidth - 32, 384);
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      this.openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
      this.alignRight = !this.fullWidth && rect.left + estimatedWidth > window.innerWidth - 16;
    },
    selectValue(val) {
      this.$emit("update:modelValue", val);
      this.close();
      this.$refs.trigger?.focus();
    },
    onDocumentPointerDown(e) {
      if (!this.isOpen) return;
      const root = this.$refs.root;
      if (root && !root.contains(e.target)) {
        this.close();
      }
    },
    onTriggerKeydown(e) {
      const count = this.options.length;
      if (count === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else {
          this.highlightedIndex = (this.highlightedIndex + 1) % count;
          this.scrollHighlightedIntoView();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else {
          this.highlightedIndex = (this.highlightedIndex - 1 + count) % count;
          this.scrollHighlightedIntoView();
        }
      } else if (e.key === "Home" && this.isOpen) {
        e.preventDefault();
        this.highlightedIndex = 0;
        this.scrollHighlightedIntoView();
      } else if (e.key === "End" && this.isOpen) {
        e.preventDefault();
        this.highlightedIndex = count - 1;
        this.scrollHighlightedIntoView();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else if (this.highlightedIndex >= 0 && this.options[this.highlightedIndex]) {
          this.selectValue(this.options[this.highlightedIndex].value);
        }
      } else if (e.key === "Escape" && this.isOpen) {
        e.preventDefault();
        this.close();
      } else if (e.key === "Tab" && this.isOpen) {
        this.close();
      }
    },
    scrollHighlightedIntoView() {
      const listbox = this.$refs.listbox;
      if (!listbox || this.highlightedIndex < 0) return;
      const optionEl = listbox.children[this.highlightedIndex];
      if (optionEl && typeof optionEl.scrollIntoView === "function") {
        optionEl.scrollIntoView({ block: "nearest" });
      }
    },
  },
};
</script>
