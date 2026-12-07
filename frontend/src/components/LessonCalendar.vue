<template>
  <div class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
    <!-- Calendar Top Toolbar -->
    <div class="flex flex-col gap-3 border-b border-slate-200/80 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div class="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
        <button
          type="button"
          @click="goToday"
          class="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
        >
          Ma
        </button>

        <div class="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50/70 p-0.5">
          <button
            type="button"
            @click="navigate(-1)"
            :aria-label="prevLabel"
            class="inline-flex size-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-slate-900 hover:shadow-2xs cursor-pointer"
          >
            <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            @click="navigate(1)"
            :aria-label="nextLabel"
            class="inline-flex size-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-slate-900 hover:shadow-2xs cursor-pointer"
          >
            <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <h3 class="text-base font-bold capitalize text-slate-900 sm:text-lg">
          {{ periodTitle }}
        </h3>
      </div>

      <!-- View Switcher -->
      <div
        role="group"
        aria-label="Naptár nézet"
        class="inline-flex self-start rounded-xl bg-slate-100 p-1 sm:self-auto"
      >
        <button
          v-for="opt in viewOptions"
          :key="opt.value"
          type="button"
          :aria-pressed="viewMode === opt.value"
          @click="setViewMode(opt.value)"
          :class="[
            'rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer',
            viewMode === opt.value
              ? 'bg-white text-emerald-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900',
          ]"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <!-- Quick-Jump Strip for Dates That Have Lessons -->
    <div
      v-if="lessonDateChips.length > 0"
      class="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 sm:px-6"
    >
      <span class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {{ mode === "schedule" ? "Lefoglalt napok:" : "Nyílt napok:" }}
      </span>
      <button
        v-for="chip in lessonDateChips"
        :key="chip.dateKey"
        type="button"
        @click="jumpToDate(chip.dateKey)"
        :class="[
          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer',
          isDateHighlighted(chip.dateKey)
            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 shadow-2xs'
            : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-700',
        ]"
      >
        <span>{{ chip.label }}</span>
        <span
          :class="[
            'rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
            isDateHighlighted(chip.dateKey)
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-100 text-slate-600',
          ]"
        >
          {{ chip.count }}
        </span>
      </button>
    </div>

    <!-- ==================== WEEK VIEW ==================== -->
    <div v-if="viewMode === 'week'" class="overflow-x-auto">
      <div :style="{ minWidth: `${weekGridMinWidth}px` }">
        <!-- Sticky Weekday Column Headers -->
        <div
          class="grid border-b border-slate-200 bg-slate-50/85"
          :style="{ gridTemplateColumns: weekGridTemplateColumns }"
        >
          <div class="flex items-center justify-end border-r border-slate-200/70 px-2.5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Idő
          </div>
          <button
            v-for="day in weekDays"
            :key="day.dateKey"
            type="button"
            @click="openDayView(day.date)"
            :title="`Ugrás a napi nézetre: ${day.weekdayLong}`"
            :class="[
              'group flex flex-col items-center justify-center border-r border-slate-200/70 px-2 py-3 transition last:border-r-0 hover:bg-emerald-50/60 cursor-pointer',
              day.isWeekend ? 'bg-slate-100/40' : '',
            ]"
          >
            <div class="flex items-center gap-1.5">
              <span
                :class="[
                  'text-xs font-semibold uppercase tracking-wide',
                  day.isToday ? 'text-emerald-700' : 'text-slate-500',
                ]"
              >
                {{ day.weekdayShort }}
              </span>
              <span
                v-if="(lessonsByDate[day.dateKey]?.length || 0) > 0"
                class="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold leading-none text-emerald-800"
              >
                {{ lessonsByDate[day.dateKey].length }} óra
              </span>
            </div>
            <span
              :class="[
                'mt-1.5 inline-flex size-9 items-center justify-center rounded-full text-sm font-bold transition',
                day.isToday
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : (lessonsByDate[day.dateKey]?.length || 0) > 0
                    ? 'bg-emerald-50 text-emerald-800 group-hover:bg-emerald-100'
                    : 'text-slate-800 group-hover:bg-slate-200/60',
              ]"
            >
              {{ day.dayNumber }}
            </span>
          </button>
        </div>

        <!-- Time Grid Body -->
        <div
          class="relative grid"
          :style="{
            gridTemplateColumns: weekGridTemplateColumns,
            height: `${totalHours * weekHourHeight}px`,
          }"
        >
          <!-- Hour Labels Gutter -->
          <div class="relative border-r border-slate-200/80 bg-white">
            <div
              v-for="(hour, idx) in hourSlots"
              :key="hour"
              class="absolute right-2.5 -translate-y-1/2 text-xs font-medium tabular-nums text-slate-400"
              :style="{ top: `${idx * weekHourHeight}px` }"
            >
              <span v-if="idx > 0">{{ formatHourLabel(hour) }}</span>
            </div>
          </div>

          <!-- 7 Day Columns -->
          <div
            v-for="day in weekDays"
            :key="day.dateKey"
            :class="[
              'relative border-r border-slate-200/70 last:border-r-0',
              day.isToday ? 'bg-emerald-50/20' : day.isWeekend ? 'bg-slate-50/55' : 'bg-white',
            ]"
          >
            <!-- Horizontal Hour & Half-Hour Lines -->
            <div
              v-for="(hour, idx) in hourSlots"
              :key="hour"
              class="pointer-events-none absolute inset-x-0 border-t border-slate-200/75"
              :style="{ top: `${idx * weekHourHeight}px`, height: `${weekHourHeight}px` }"
            >
              <div class="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-100"></div>
            </div>

            <!-- Current Time Indicator Line -->
            <div
              v-if="day.isToday && currentTimeOffsetPercent !== null"
              class="pointer-events-none absolute inset-x-0 z-20 flex items-center"
              :style="{ top: `${currentTimeOffsetPercent}%` }"
            >
              <span class="-ml-1 size-2 rounded-full bg-rose-500"></span>
              <div class="h-0.5 w-full bg-rose-500"></div>
            </div>

            <!-- Positioned Lesson Event Cards -->
            <button
              v-for="item in weekLayoutsByDate[day.dateKey]"
              :key="item.lesson.id"
              type="button"
              @click="openLessonDialog(item.lesson)"
              :aria-label="eventAriaLabel(item.lesson)"
              :style="getEventBlockStyle(item, weekHourHeight, 4)"
              :class="[
                'group absolute z-10 flex flex-col justify-between overflow-hidden rounded-xl border border-l-4 text-left shadow-xs ring-1 ring-white/95 transition duration-150 hover:z-30 hover:-translate-y-0.5 hover:shadow-md focus-visible:z-30 focus-visible:outline-2 focus-visible:outline-emerald-600 cursor-pointer',
                isCompactDuration(item) ? 'px-2 py-1.5' : 'px-2.5 py-2',
                getEventClasses(item.lesson),
              ]"
            >
              <!-- Top block: Time + Status + Subject -->
              <div class="min-w-0 space-y-0.5">
                <div class="flex items-center justify-between gap-1.5">
                  <span class="truncate text-[11px] font-bold tabular-nums opacity-85">
                    {{ formatTimeRange(item.lesson.startTime, item.lesson.endTime) }}
                  </span>
                  <span
                    v-if="mode === 'admin'"
                    :class="[
                      'shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold leading-none',
                      item.lesson.availableSpots === 0
                        ? 'bg-rose-600 text-white'
                        : item.lesson.availableSpots <= 3
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-white/85 text-slate-700',
                    ]"
                  >
                    {{ item.lesson.registeredCount }}/{{ item.lesson.capacity }} fő
                  </span>
                  <span
                    v-else-if="mode === 'browse' && item.lesson.isRegistered"
                    class="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white"
                    title="Jelentkezve"
                  >
                    ✓
                  </span>
                  <span
                    v-else-if="mode === 'browse' && item.lesson.availableSpots === 0"
                    class="shrink-0 rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white"
                  >
                    Betelt
                  </span>
                  <span
                    v-else-if="mode === 'browse' && typeof item.lesson.availableSpots === 'number'"
                    class="shrink-0 rounded-md bg-white/85 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-slate-700"
                  >
                    {{ item.lesson.availableSpots }} hely
                  </span>
                </div>

                <p
                  :class="[
                    'font-bold leading-snug text-slate-900',
                    isCompactDuration(item)
                      ? 'truncate text-xs'
                      : 'line-clamp-2 text-[13px]',
                  ]"
                >
                  {{ item.lesson.subject }}
                </p>
              </div>

              <!-- Bottom meta strip: Szak + Room -->
              <div
                v-if="!isVeryShortDuration(item)"
                class="mt-1 flex min-w-0 items-center justify-between gap-1.5 pt-0.5"
              >
                <span
                  v-if="item.lesson.major"
                  class="truncate rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700"
                >
                  {{ item.lesson.major }}
                </span>
                <span class="shrink-0 truncate text-[11px] font-semibold opacity-80">
                  {{ item.lesson.room }}
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== DAY VIEW ==================== -->
    <div v-else-if="viewMode === 'day'">
      <!-- Day Header Banner -->
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/70 px-4 py-3.5 sm:px-6">
        <div class="flex items-center gap-3">
          <div
            :class="[
              'flex size-12 flex-col items-center justify-center rounded-xl border text-center',
              isAnchorToday
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                : 'border-slate-200 bg-white text-slate-900',
            ]"
          >
            <span class="text-[10px] font-semibold uppercase leading-none opacity-80">
              {{ anchorWeekdayShort }}
            </span>
            <span class="mt-0.5 text-lg font-extrabold leading-none">
              {{ anchorDate.getDate() }}
            </span>
          </div>
          <div>
            <p class="text-base font-bold capitalize text-slate-900">
              {{ formatDate(anchorDate) }}
            </p>
            <p class="text-xs text-slate-500">
              {{
                activeDayLessons.length === 0
                  ? "Erre a napra nincs megjeleníthető óra."
                  : `${activeDayLessons.length} meghirdetett óra ezen a napon`
              }}
            </p>
          </div>
        </div>

        <button
          v-if="activeDayLessons.length === 0 && lessonDateChips.length > 0"
          type="button"
          @click="jumpToDate(lessonDateChips[0].dateKey)"
          class="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
        >
          Ugrás a következő órához ({{ lessonDateChips[0].label }}) →
        </button>
      </div>

      <!-- Day Time Grid -->
      <div class="overflow-x-auto">
        <div
          class="relative grid"
          :style="{
            gridTemplateColumns: '4.5rem minmax(0, 1fr)',
            minWidth: `${dayGridMinWidth}px`,
            height: `${totalHours * dayHourHeight}px`,
          }"
        >
          <!-- Hour Labels -->
          <div class="relative border-r border-slate-200/80 bg-white">
            <div
              v-for="(hour, idx) in hourSlots"
              :key="hour"
              class="absolute right-3 -translate-y-1/2 text-xs font-medium tabular-nums text-slate-400"
              :style="{ top: `${idx * dayHourHeight}px` }"
            >
              <span v-if="idx > 0">{{ formatHourLabel(hour) }}</span>
            </div>
          </div>

          <!-- Single Day Column -->
          <div class="relative bg-white">
            <div
              v-for="(hour, idx) in hourSlots"
              :key="hour"
              class="pointer-events-none absolute inset-x-0 border-t border-slate-200/75"
              :style="{ top: `${idx * dayHourHeight}px`, height: `${dayHourHeight}px` }"
            >
              <div class="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-100"></div>
            </div>

            <!-- Current Time Indicator -->
            <div
              v-if="isAnchorToday && currentTimeOffsetPercent !== null"
              class="pointer-events-none absolute inset-x-0 z-20 flex items-center"
              :style="{ top: `${currentTimeOffsetPercent}%` }"
            >
              <span class="-ml-1 size-2.5 rounded-full bg-rose-500"></span>
              <div class="h-0.5 w-full bg-rose-500"></div>
            </div>

            <!-- Positioned Day Event Cards -->
            <button
              v-for="item in activeDayLayout"
              :key="item.lesson.id"
              type="button"
              @click="openLessonDialog(item.lesson)"
              :aria-label="eventAriaLabel(item.lesson)"
              :style="getEventBlockStyle(item, dayHourHeight, 6)"
              :class="[
                'group absolute z-10 flex flex-col justify-between overflow-hidden rounded-xl border border-l-4 px-3.5 py-2.5 text-left shadow-xs ring-1 ring-white/95 transition duration-150 hover:z-30 hover:-translate-y-0.5 hover:shadow-md focus-visible:z-30 focus-visible:outline-2 focus-visible:outline-emerald-600 cursor-pointer',
                getEventClasses(item.lesson),
              ]"
            >
              <!-- Header badges -->
              <div class="flex flex-wrap items-center justify-between gap-1.5">
                <span class="text-xs font-bold tabular-nums opacity-90">
                  {{ formatTimeRange(item.lesson.startTime, item.lesson.endTime) }}
                </span>
                <div class="flex flex-wrap items-center gap-1.5">
                  <span
                    v-if="item.lesson.major"
                    class="rounded-md bg-white/85 px-2 py-0.5 text-[11px] font-semibold text-violet-800"
                  >
                    {{ item.lesson.major }}
                  </span>
                  <span class="rounded-md bg-white/85 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    Terem: {{ item.lesson.room }}
                  </span>
                  <span
                    v-if="mode === 'admin'"
                    :class="[
                      'rounded-md px-2 py-0.5 text-[11px] font-bold',
                      item.lesson.availableSpots === 0
                        ? 'bg-rose-600 text-white'
                        : item.lesson.availableSpots <= 3
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-white/85 text-slate-700',
                    ]"
                  >
                    {{ item.lesson.registeredCount }} / {{ item.lesson.capacity }} jelentkező
                  </span>
                  <span
                    v-else-if="mode === 'browse' && item.lesson.isRegistered"
                    class="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white"
                  >
                    Jelentkezve ✓
                  </span>
                  <span
                    v-else-if="mode === 'browse'"
                    :class="[
                      'rounded-md px-2 py-0.5 text-[11px] font-bold',
                      item.lesson.availableSpots === 0
                        ? 'bg-rose-600 text-white'
                        : item.lesson.availableSpots <= 3
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-white/85 text-emerald-700',
                    ]"
                  >
                    {{
                      item.lesson.availableSpots === 0
                        ? "Betelt"
                        : `${item.lesson.availableSpots} szabad hely`
                    }}
                  </span>
                </div>
              </div>

              <!-- Title + Teacher -->
              <div class="mt-1 min-w-0">
                <p class="truncate text-sm font-bold leading-snug text-slate-900 sm:text-[15px]">
                  {{ item.lesson.subject }}
                </p>
                <p class="mt-0.5 truncate text-xs opacity-80">
                  Tanár: <span class="font-semibold">{{ item.lesson.teacher }}</span>
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== MONTH VIEW ==================== -->
    <div v-else>
      <!-- Weekday Headers -->
      <div class="grid grid-cols-7 border-b border-slate-200 bg-slate-50/85">
        <div
          v-for="(dayName, idx) in weekdaysLong"
          :key="dayName"
          class="border-r border-slate-200/70 py-3 text-center text-xs font-semibold text-slate-600 last:border-r-0"
        >
          <span class="hidden sm:inline">{{ dayName }}</span>
          <span class="sm:hidden">{{ weekdaysShort[idx] }}</span>
        </div>
      </div>

      <!-- Month Cells -->
      <div class="grid grid-cols-7">
        <div
          v-for="cell in monthDays"
          :key="cell.dateKey"
          :class="[
            'min-h-28 border-b border-r border-slate-200/75 p-2 transition sm:min-h-36 sm:p-2.5 [&:nth-child(7n)]:border-r-0',
            !cell.isCurrentMonth
              ? 'bg-slate-50/80 text-slate-400'
              : cell.isWeekend
                ? 'bg-slate-50/40'
                : 'bg-white',
          ]"
        >
          <div class="flex items-center justify-between">
            <button
              type="button"
              @click="openDayView(cell.date)"
              :class="[
                'inline-flex size-7 items-center justify-center rounded-full text-xs font-bold transition cursor-pointer',
                cell.isToday
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : cell.isCurrentMonth
                    ? 'text-slate-800 hover:bg-slate-100'
                    : 'text-slate-400 hover:bg-slate-200/60',
              ]"
            >
              {{ cell.dayNumber }}
            </button>

            <span
              v-if="(lessonsByDate[cell.dateKey]?.length || 0) > 0"
              class="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 sm:inline"
            >
              {{ lessonsByDate[cell.dateKey].length }} óra
            </span>
          </div>

          <!-- Event Chips -->
          <div class="mt-2 space-y-1.5">
            <button
              v-for="lesson in (lessonsByDate[cell.dateKey] || []).slice(0, 4)"
              :key="lesson.id"
              type="button"
              @click="openLessonDialog(lesson)"
              :aria-label="eventAriaLabel(lesson)"
              :class="[
                'flex w-full items-center gap-1.5 truncate rounded-lg border border-l-[3px] px-2 py-1 text-left text-xs font-semibold transition hover:brightness-95 cursor-pointer',
                getEventClasses(lesson),
              ]"
            >
              <span class="hidden shrink-0 tabular-nums opacity-80 sm:inline">
                {{ formatTimeShort(lesson.startTime) }}
              </span>
              <span class="truncate text-slate-900">{{ lesson.subject }}</span>
            </button>

            <button
              v-if="(lessonsByDate[cell.dateKey]?.length || 0) > 4"
              type="button"
              @click="openDayView(cell.date)"
              class="w-full rounded-md px-2 py-0.5 text-left text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
            >
              +{{ lessonsByDate[cell.dateKey].length - 4 }} további óra
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Calendar Legend Footer -->
    <div class="flex flex-col gap-2 border-t border-slate-200/80 bg-slate-50/70 px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div v-if="mode === 'browse'" class="flex flex-wrap items-center gap-3.5">
        <span class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-emerald-500"></span>
          Jelentkezve
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-sky-500"></span>
          Szabad hely
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-amber-500"></span>
          Kevés hely (≤ 3)
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-rose-500"></span>
          Betelt
        </span>
      </div>
      <div v-else-if="mode === 'admin'" class="flex flex-wrap items-center gap-3.5">
        <span class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-sky-500"></span>
          Szabad helyek
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-amber-500"></span>
          Kevés hely (≤ 3)
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-rose-500"></span>
          Betelt
        </span>
      </div>
      <div v-else class="flex items-center gap-1.5 font-medium text-emerald-800">
        <span class="size-2.5 rounded-full bg-emerald-500"></span>
        Lefoglalt nyílt óráid ({{ lessons.length }} db)
      </div>

      <p class="text-[11px] text-slate-500">
        {{
          mode === "admin"
            ? "Kattints egy órára a szerkesztéshez, résztvevők megtekintéséhez, törléshez vagy .ics mentéshez."
            : "Kattints egy órára a részletekért és a Google / Apple Naptár (.ics) mentéshez, vagy a nap nevére a napi nézethez."
        }}
      </p>
    </div>

    <!-- Native Accessible Event Detail Modal (<dialog>) -->
    <dialog
      ref="eventDialog"
      closedby="any"
      :aria-labelledby="dialogTitleId"
      @close="onDialogClose"
      class="m-auto w-[min(calc(100%-2rem),34rem)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl"
    >
      <div v-if="activeLesson" class="overflow-hidden rounded-2xl">
        <!-- Modal Top Accent Bar -->
        <div :class="['border-b px-5 py-4 sm:px-6', getModalHeaderClasses(activeLesson)]">
          <div class="flex items-start justify-between gap-3">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <span
                  v-if="mode === 'admin'"
                  :class="[
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white',
                    activeLesson.availableSpots === 0
                      ? 'bg-rose-600'
                      : activeLesson.availableSpots <= 3
                        ? 'bg-amber-500'
                        : 'bg-sky-600',
                  ]"
                >
                  {{ activeLesson.registeredCount }} / {{ activeLesson.capacity }} jelentkező
                </span>
                <span
                  v-else-if="mode === 'schedule' || activeLesson.isRegistered"
                  class="inline-flex items-center rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white"
                >
                  Jelentkezve ✓
                </span>
                <span
                  v-else-if="activeLesson.availableSpots === 0"
                  class="inline-flex items-center rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white"
                >
                  Betelt
                </span>
                <span
                  v-else-if="typeof activeLesson.availableSpots === 'number'"
                  :class="[
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                    activeLesson.availableSpots <= 3
                      ? 'bg-amber-500 text-white'
                      : 'bg-sky-600 text-white',
                  ]"
                >
                  {{ activeLesson.availableSpots }} szabad hely
                </span>

                <span
                  v-if="activeLesson.major"
                  class="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold text-violet-800"
                >
                  Szak: {{ activeLesson.major }}
                </span>
              </div>

              <h1 :id="dialogTitleId" class="text-lg font-extrabold leading-snug text-slate-900">
                {{ activeLesson.subject }}
              </h1>
            </div>

            <button
              type="button"
              @click="closeDialog"
              aria-label="Ablak bezárása"
              class="inline-flex size-8 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white/80 hover:text-slate-900 cursor-pointer"
            >
              <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Modal Body -->
        <div class="space-y-4 px-5 py-5 sm:px-6">
          <!-- Key Details Grid -->
          <div class="grid gap-3 text-sm sm:grid-cols-2">
            <div class="flex items-start gap-3 sm:col-span-2">
              <span class="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-amber-200/70 bg-amber-50 text-amber-700">
                <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 5.5V10L13 11.5M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div>
                <p class="font-semibold text-slate-900">
                  {{ formatTimeRange(activeLesson.startTime, activeLesson.endTime) }}
                </p>
                <p class="text-xs capitalize text-slate-500">
                  {{ formatDate(activeLesson.startTime) }}
                </p>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <span class="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-sky-200/70 bg-sky-50 text-sky-700">
                <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 17.5C10 17.5 15.5 13 15.5 8.5A5.5 5.5 0 1 0 4.5 8.5C4.5 13 10 17.5 10 17.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
                  <circle cx="10" cy="8.5" r="1.75" stroke="currentColor" stroke-width="1.7" />
                </svg>
              </span>
              <div class="min-w-0">
                <p class="text-xs text-slate-500">Helyszín / Terem</p>
                <p class="truncate font-semibold text-slate-900">{{ activeLesson.room }}</p>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <span class="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-emerald-200/70 bg-emerald-50 text-emerald-700">
                <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="10" cy="6.5" r="3" stroke="currentColor" stroke-width="1.7" />
                  <path d="M4.5 16.5C5.2 13.7 7.3 12 10 12C12.7 12 14.8 13.7 15.5 16.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
                </svg>
              </span>
              <div class="min-w-0">
                <p class="text-xs text-slate-500">Oktató</p>
                <p class="truncate font-semibold text-slate-900">{{ activeLesson.teacher }}</p>
              </div>
            </div>

            <div v-if="activeLesson.major" class="flex items-center gap-3 sm:col-span-2">
              <span class="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-violet-200/70 bg-violet-50 text-violet-700">
                <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 3.5L2.5 7.5L10 11.5L17.5 7.5L10 3.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
                  <path d="M5 9V13.5C5 15 7.2 16.5 10 16.5C12.8 16.5 15 15 15 13.5V9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div class="min-w-0">
                <p class="text-xs text-slate-500">Szak</p>
                <p class="truncate font-semibold text-slate-900">{{ activeLesson.major }}</p>
              </div>
            </div>
          </div>

          <!-- Description -->
          <p
            v-if="activeLesson.description"
            class="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600"
          >
            {{ activeLesson.description }}
          </p>

          <!-- Capacity Bar (Browse & Admin modes) -->
          <div
            v-if="(mode === 'browse' || mode === 'admin') && typeof activeLesson.availableSpots === 'number'"
            class="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
          >
            <div class="flex items-center justify-between text-xs">
              <span
                :class="[
                  'font-semibold',
                  activeLesson.availableSpots === 0
                    ? 'text-rose-600'
                    : activeLesson.availableSpots <= 3
                      ? 'text-amber-600'
                      : 'text-emerald-700',
                ]"
              >
                {{
                  activeLesson.availableSpots === 0
                    ? "Betelt (0 szabad hely)"
                    : `${activeLesson.availableSpots} szabad hely`
                }}
              </span>
              <span class="text-slate-500">
                {{ activeLesson.registeredCount }} / {{ activeLesson.capacity }} fő
              </span>
            </div>
            <div class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
              <div
                class="h-full rounded-full transition-all duration-300"
                :class="
                  activeLesson.availableSpots === 0
                    ? 'bg-rose-500'
                    : activeLesson.availableSpots <= 3
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                "
                :style="{
                  width: `${Math.min(100, (activeLesson.registeredCount / activeLesson.capacity) * 100)}%`,
                }"
              ></div>
            </div>
          </div>

          <!-- Add to Own Calendar (Google Calendar & Apple Calendar .ics) -->
          <div class="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
            <p class="text-xs font-bold text-slate-800">
              Hozzáadás saját naptárhoz
            </p>
            <div class="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <a
                :href="googleCalendarHref"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
              >
                <svg class="size-4 shrink-0 text-sky-600" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <rect x="3" y="4" width="14" height="13" rx="2.5" stroke="currentColor" stroke-width="1.6" />
                  <path d="M3 8H17M7 2.5V5M13 2.5V5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                  <path d="M10 10.5V14.5M8 12.5H12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                </svg>
                Google Naptár
              </a>

              <button
                type="button"
                @click="exportSingleIcs(activeLesson)"
                class="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
              >
                <svg class="size-4 shrink-0 text-emerald-600" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 3.5V12.5M10 12.5L6.75 9.25M10 12.5L13.25 9.25" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M3.5 14V15.5A1.5 1.5 0 0 0 5 17H15A1.5 1.5 0 0 0 16.5 15.5V14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
                </svg>
                Apple Naptár (.ics)
              </button>
            </div>
            <p class="mt-2 text-[11px] leading-relaxed text-slate-500">
              Az <code class="font-semibold text-slate-600">.ics</code> fájl Apple Naptárban (Mac, iPhone, iPad), Google Naptárban és Outlookban is megnyitható.
            </p>
          </div>

          <!-- Registration / Cancellation / Admin Primary Actions -->
          <div class="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <template v-if="mode === 'admin'">
              <button
                type="button"
                @click="triggerAdminEdit(activeLesson)"
                class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 cursor-pointer"
              >
                Szerkesztés
              </button>

              <button
                type="button"
                @click="triggerAdminAttendees(activeLesson)"
                class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
              >
                Résztvevők ({{ activeLesson.registeredCount || 0 }})
              </button>

              <template v-if="confirmingDelete">
                <button
                  type="button"
                  :disabled="busyLessonId === activeLesson.id"
                  @click="$emit('delete', activeLesson)"
                  class="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                >
                  {{ busyLessonId === activeLesson.id ? "Törlés..." : "Biztosan törlöm" }}
                </button>
                <button
                  type="button"
                  @click="confirmingDelete = false"
                  class="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Mégse
                </button>
              </template>

              <button
                v-else
                type="button"
                @click="confirmingDelete = true"
                class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
              >
                Törlés
              </button>
            </template>

            <template v-else-if="mode === 'schedule'">
              <button
                type="button"
                :disabled="busyLessonId === activeLesson.id"
                @click="$emit('cancel', activeLesson)"
                class="flex-1 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 sm:flex-none cursor-pointer"
              >
                {{
                  busyLessonId === activeLesson.id
                    ? "Visszamondás..."
                    : "Jelentkezés visszamondása"
                }}
              </button>
            </template>

            <template v-else>
              <button
                v-if="activeLesson.isRegistered"
                type="button"
                :disabled="busyLessonId === activeLesson.id"
                @click="$emit('cancel', activeLesson)"
                class="flex-1 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 sm:flex-none cursor-pointer"
              >
                {{
                  busyLessonId === activeLesson.id
                    ? "Visszamondás..."
                    : "Jelentkezés visszamondása"
                }}
              </button>

              <button
                v-else
                type="button"
                autofocus
                :disabled="activeLesson.availableSpots === 0 || busyLessonId === activeLesson.id"
                @click="$emit('register', activeLesson)"
                :class="[
                  'flex-1 rounded-xl px-5 py-2.5 text-xs font-semibold transition sm:flex-none',
                  activeLesson.availableSpots === 0
                    ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                    : 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700 cursor-pointer',
                ]"
              >
                {{
                  busyLessonId === activeLesson.id
                    ? "Jelentkezés..."
                    : activeLesson.availableSpots === 0
                      ? "Betelt"
                      : "Jelentkezés az órára"
                }}
              </button>
            </template>

            <button
              type="button"
              @click="closeDialog"
              class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
            >
              Bezárás
            </button>
          </div>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script>
import {
  formatDate,
  formatTimeRange,
  formatTimeShort,
  formatShortDateChip,
  toDateKey,
  fromDateKey,
} from "../utils/format";
import {
  HU_WEEKDAYS_SHORT,
  HU_WEEKDAYS_LONG,
  startOfDay,
  addDays,
  getWeekDays,
  getMonthGrid,
  pickInitialCalendarDate,
  computeVisibleHourRange,
  computeDayEventLayout,
} from "../utils/calendarLayout";
import {
  downloadLessonIcs,
  buildGoogleCalendarUrl,
} from "../utils/calendarExport";

const SCHEDULE_PALETTES = [
  "bg-emerald-50/95 border-emerald-200 border-l-emerald-600 text-emerald-950",
  "bg-sky-50/95 border-sky-200 border-l-sky-600 text-sky-950",
  "bg-amber-50/95 border-amber-200 border-l-amber-500 text-amber-950",
  "bg-violet-50/95 border-violet-200 border-l-violet-600 text-violet-950",
  "bg-teal-50/95 border-teal-200 border-l-teal-600 text-teal-950",
];

let dialogInstanceCounter = 0;

export default {
  name: "LessonCalendar",
  props: {
    lessons: { type: Array, required: true },
    mode: {
      type: String,
      default: "browse", // 'browse' | 'schedule' | 'admin'
    },
    busyLessonId: { type: Number, default: null },
  },
  emits: ["register", "cancel", "attendees", "edit", "delete", "notify"],
  data() {
    dialogInstanceCounter += 1;
    const isNarrow =
      typeof window !== "undefined" ? window.innerWidth < 640 : false;

    return {
      dialogTitleId: `lesson-dialog-title-${dialogInstanceCounter}`,
      viewMode: isNarrow ? "day" : "week", // 'day' | 'week' | 'month'
      anchorDate: pickInitialCalendarDate(this.lessons),
      hasUserNavigated: false,
      selectedLessonId: null,
      confirmingDelete: false,
      weekHourHeight: 136,
      dayHourHeight: 160,
      nowTimer: null,
      now: new Date(),
      weekdaysShort: HU_WEEKDAYS_SHORT,
      weekdaysLong: HU_WEEKDAYS_LONG,
      viewOptions: [
        { value: "day", label: "Nap" },
        { value: "week", label: "Hét" },
        { value: "month", label: "Hónap" },
      ],
      dialogFallbackCleanup: null,
    };
  },
  computed: {
    lessonsByDate() {
      const grouped = {};
      for (const lesson of this.lessons) {
        const key = toDateKey(lesson.startTime);
        if (!key) continue;
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(lesson);
      }
      for (const key of Object.keys(grouped)) {
        grouped[key].sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        );
      }
      return grouped;
    },
    lessonDateChips() {
      return Object.keys(this.lessonsByDate)
        .sort()
        .map((dateKey) => {
          const date = fromDateKey(dateKey);
          return {
            dateKey,
            date,
            label: formatShortDateChip(date),
            count: this.lessonsByDate[dateKey].length,
          };
        });
    },
    weekDays() {
      return getWeekDays(this.anchorDate);
    },
    weekLayoutsByDate() {
      const map = {};
      for (const day of this.weekDays) {
        map[day.dateKey] = computeDayEventLayout(this.lessonsByDate[day.dateKey] || []);
      }
      return map;
    },
    weekDayMaxCols() {
      const map = {};
      for (const day of this.weekDays) {
        const items = this.weekLayoutsByDate[day.dateKey] || [];
        let maxCols = 1;
        for (const item of items) {
          if (item.colCount > maxCols) maxCols = item.colCount;
        }
        map[day.dateKey] = maxCols;
      }
      return map;
    },
    weekHasSimultaneousLessons() {
      return Object.values(this.weekDayMaxCols).some((cols) => cols > 1);
    },
    weekGridTemplateColumns() {
      // Give days with simultaneous lessons proportionally wider columns so parallel cards stay spacious and readable
      const tracks = this.weekDays.map((day) => {
        const cols = this.weekDayMaxCols[day.dateKey] || 1;
        if (!this.weekHasSimultaneousLessons) {
          return "minmax(150px, 1fr)";
        }
        if (cols === 1) {
          const hasLessons = (this.lessonsByDate[day.dateKey]?.length || 0) > 0;
          return hasLessons ? "minmax(160px, 1.15fr)" : "minmax(96px, 0.72fr)";
        }
        const minPx = Math.min(cols * 175, 760);
        const frWeight = (1 + (cols - 1) * 0.95).toFixed(2);
        return `minmax(${minPx}px, ${frWeight}fr)`;
      });
      return `4.25rem ${tracks.join(" ")}`;
    },
    weekGridMinWidth() {
      let total = 68; // time gutter
      for (const day of this.weekDays) {
        const cols = this.weekDayMaxCols[day.dateKey] || 1;
        if (!this.weekHasSimultaneousLessons) {
          total += 150;
        } else if (cols === 1) {
          const hasLessons = (this.lessonsByDate[day.dateKey]?.length || 0) > 0;
          total += hasLessons ? 160 : 96;
        } else {
          total += Math.min(cols * 175, 760);
        }
      }
      return total;
    },
    monthDays() {
      return getMonthGrid(this.anchorDate);
    },
    anchorDateKey() {
      return toDateKey(this.anchorDate);
    },
    isAnchorToday() {
      return this.anchorDateKey === toDateKey(this.now);
    },
    anchorWeekdayShort() {
      const idx = (this.anchorDate.getDay() + 6) % 7;
      return HU_WEEKDAYS_SHORT[idx];
    },
    activeDayLessons() {
      return this.lessonsByDate[this.anchorDateKey] || [];
    },
    activeDayLayout() {
      return computeDayEventLayout(this.activeDayLessons);
    },
    dayGridMinWidth() {
      let maxCols = 1;
      for (const item of this.activeDayLayout) {
        if (item.colCount > maxCols) maxCols = item.colCount;
      }
      return Math.max(540, 72 + maxCols * 240);
    },
    visibleRangeLessons() {
      if (this.viewMode === "day") {
        return this.activeDayLessons;
      }
      if (this.viewMode === "week") {
        const keys = new Set(this.weekDays.map((d) => d.dateKey));
        return this.lessons.filter((l) => keys.has(toDateKey(l.startTime)));
      }
      return this.lessons;
    },
    hourRange() {
      const source =
        this.visibleRangeLessons.length > 0 ? this.visibleRangeLessons : this.lessons;
      return computeVisibleHourRange(source, 8, 16);
    },
    hourSlots() {
      const hours = [];
      for (let h = this.hourRange.startHour; h < this.hourRange.endHour; h += 1) {
        hours.push(h);
      }
      return hours;
    },
    totalHours() {
      return Math.max(1, this.hourRange.endHour - this.hourRange.startHour);
    },
    currentTimeOffsetPercent() {
      const minutes = this.now.getHours() * 60 + this.now.getMinutes();
      const startMin = this.hourRange.startHour * 60;
      const endMin = this.hourRange.endHour * 60;
      if (minutes < startMin || minutes > endMin) return null;
      return ((minutes - startMin) / (endMin - startMin)) * 100;
    },
    periodTitle() {
      if (this.viewMode === "day") {
        return this.anchorDate.toLocaleDateString("hu-HU", {
          year: "numeric",
          month: "long",
          day: "numeric",
          weekday: "long",
        });
      }
      if (this.viewMode === "month") {
        return this.anchorDate.toLocaleDateString("hu-HU", {
          year: "numeric",
          month: "long",
        });
      }
      const first = this.weekDays[0].date;
      const last = this.weekDays[6].date;
      if (first.getMonth() === last.getMonth()) {
        const monthYear = first.toLocaleDateString("hu-HU", {
          year: "numeric",
          month: "long",
        });
        return `${monthYear} ${first.getDate()} – ${last.getDate()}.`;
      }
      const startLabel = first.toLocaleDateString("hu-HU", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      const endLabel = last.toLocaleDateString("hu-HU", {
        month: "short",
        day: "numeric",
      });
      return `${startLabel} – ${endLabel}`;
    },
    prevLabel() {
      if (this.viewMode === "day") return "Előző nap";
      if (this.viewMode === "month") return "Előző hónap";
      return "Előző hét";
    },
    nextLabel() {
      if (this.viewMode === "day") return "Következő nap";
      if (this.viewMode === "month") return "Következő hónap";
      return "Következő hét";
    },
    activeLesson() {
      if (this.selectedLessonId == null) return null;
      return this.lessons.find((l) => l.id === this.selectedLessonId) || null;
    },
    googleCalendarHref() {
      if (!this.activeLesson) return "#";
      return buildGoogleCalendarUrl(this.activeLesson);
    },
  },
  watch: {
    lessons: {
      handler(newLessons) {
        if (!this.hasUserNavigated && newLessons.length > 0) {
          this.anchorDate = pickInitialCalendarDate(newLessons);
        }
        if (
          this.selectedLessonId != null &&
          !newLessons.some((l) => l.id === this.selectedLessonId)
        ) {
          this.closeDialog();
        }
      },
      deep: false,
    },
  },
  mounted() {
    this.nowTimer = setInterval(() => {
      this.now = new Date();
    }, 60_000);

    // Light-dismiss fallback for browsers without native <dialog closedby="any">
    const dialog = this.$refs.eventDialog;
    if (
      dialog &&
      typeof HTMLDialogElement !== "undefined" &&
      !("closedBy" in HTMLDialogElement.prototype)
    ) {
      const isOutside = (e) => {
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
      this.dialogFallbackCleanup = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }
  },
  beforeUnmount() {
    if (this.nowTimer) clearInterval(this.nowTimer);
    if (this.dialogFallbackCleanup) this.dialogFallbackCleanup();
  },
  methods: {
    formatDate,
    formatTimeRange,
    formatTimeShort,
    formatHourLabel(hour) {
      return `${String(hour).padStart(2, "0")}:00`;
    },
    isCompactDuration(item) {
      return item.endMinutes - item.startMinutes <= 35;
    },
    isVeryShortDuration(item) {
      return item.endMinutes - item.startMinutes <= 25;
    },
    setViewMode(mode) {
      this.viewMode = mode;
    },
    goToday() {
      this.hasUserNavigated = true;
      this.anchorDate = startOfDay(new Date());
    },
    navigate(direction) {
      this.hasUserNavigated = true;
      if (this.viewMode === "day") {
        this.anchorDate = addDays(this.anchorDate, direction);
      } else if (this.viewMode === "week") {
        this.anchorDate = addDays(this.anchorDate, direction * 7);
      } else {
        this.anchorDate = new Date(
          this.anchorDate.getFullYear(),
          this.anchorDate.getMonth() + direction,
          1
        );
      }
    },
    jumpToDate(dateKey) {
      this.hasUserNavigated = true;
      this.anchorDate = fromDateKey(dateKey);
    },
    openDayView(date) {
      this.hasUserNavigated = true;
      this.anchorDate = startOfDay(date);
      this.viewMode = "day";
    },
    isDateHighlighted(dateKey) {
      if (this.viewMode === "day") {
        return this.anchorDateKey === dateKey;
      }
      if (this.viewMode === "week") {
        return this.weekDays.some((d) => d.dateKey === dateKey);
      }
      const d = fromDateKey(dateKey);
      return (
        d.getFullYear() === this.anchorDate.getFullYear() &&
        d.getMonth() === this.anchorDate.getMonth()
      );
    },
    getEventBlockStyle(item, hourHeight, gutterPx = 4) {
      const startOffsetMin = item.startMinutes - this.hourRange.startHour * 60;
      const durationMin = item.endMinutes - item.startMinutes;
      const pxPerMin = hourHeight / 60;

      const top = Math.max(0, startOffsetMin * pxPerMin + 3);
      const height = Math.max(54, durationMin * pxPerMin - 6);
      const widthPercent = 100 / item.colCount;
      const leftPercent = item.colIndex * widthPercent;

      return {
        top: `${top}px`,
        height: `${height}px`,
        left: `calc(${leftPercent}% + ${gutterPx}px)`,
        width: `calc(${widthPercent}% - ${gutterPx * 2}px)`,
      };
    },
    getEventClasses(lesson) {
      if (this.mode === "schedule") {
        const paletteIndex = Math.abs(Number(lesson.id) || 0) % SCHEDULE_PALETTES.length;
        return SCHEDULE_PALETTES[paletteIndex];
      }
      if (this.mode === "browse" && lesson.isRegistered) {
        return "bg-emerald-50/95 border-emerald-300 border-l-emerald-600 text-emerald-950";
      }
      if (lesson.availableSpots === 0) {
        return "bg-rose-50/90 border-rose-200 border-l-rose-500 text-rose-950 opacity-85";
      }
      if (lesson.availableSpots <= 3) {
        return "bg-amber-50/95 border-amber-200 border-l-amber-500 text-amber-950";
      }
      return "bg-sky-50/95 border-sky-200 border-l-sky-600 text-sky-950";
    },
    getModalHeaderClasses(lesson) {
      if (this.mode === "schedule" || (this.mode === "browse" && lesson.isRegistered)) {
        return "border-emerald-100 bg-emerald-50/70";
      }
      if (lesson.availableSpots === 0) {
        return "border-rose-100 bg-rose-50/70";
      }
      if (lesson.availableSpots <= 3) {
        return "border-amber-100 bg-amber-50/70";
      }
      return "border-sky-100 bg-sky-50/70";
    },
    eventAriaLabel(lesson) {
      const time = formatTimeRange(lesson.startTime, lesson.endTime);
      const majorPart = lesson.major ? `, szak: ${lesson.major}` : "";
      return `${lesson.subject}${majorPart}, ${time}, terem: ${lesson.room}, tanár: ${lesson.teacher}`;
    },
    openLessonDialog(lesson) {
      this.confirmingDelete = false;
      this.selectedLessonId = lesson.id;
      this.$nextTick(() => {
        const dialog = this.$refs.eventDialog;
        if (dialog && !dialog.open) {
          dialog.showModal();
        }
      });
    },
    triggerAdminEdit(lesson) {
      this.closeDialog();
      this.$emit("edit", lesson);
    },
    triggerAdminAttendees(lesson) {
      this.closeDialog();
      this.$emit("attendees", lesson);
    },
    closeDialog() {
      this.confirmingDelete = false;
      const dialog = this.$refs.eventDialog;
      if (dialog && dialog.open) {
        dialog.close();
      } else {
        this.selectedLessonId = null;
      }
    },
    onDialogClose() {
      const dialog = this.$refs.eventDialog;
      if (dialog) {
        dialog.returnValue = "";
      }
      this.confirmingDelete = false;
      this.selectedLessonId = null;
    },
    exportSingleIcs(lesson) {
      downloadLessonIcs(lesson);
      this.$emit("notify", {
        type: "success",
        message: `Naptárfájl (.ics) letöltve: ${lesson.subject}`,
      });
    },
  },
};
</script>
