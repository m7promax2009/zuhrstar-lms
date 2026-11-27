import React, { useState, useEffect } from 'react'
import lesson from '../assets/lesson.png'
import { extraLessonsAPI } from '../Api/api'
import { NavLink } from 'react-router-dom'

// ─── Helpers ──────────────────────────────────────────────────────────────────
const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa']

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}
function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay()
}
function isoDate(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function normalizeAvailabilitySlots(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw
  if (Array.isArray(raw?.slots)) return raw.slots
  if (Array.isArray(raw?.data?.slots)) return raw.data.slots
  if (Array.isArray(raw?.availableSlots)) return raw.availableSlots
  return []
}

// ─── Tab styles ───────────────────────────────────────────────────────────────
const activeTab = 'text-[#0058EB] border-b-2 border-[#0058EB] pb-1 text-sm font-medium no-underline'
const inactiveTab = 'text-gray-500 text-sm pb-1 hover:text-gray-700 no-underline'

// ─── Calendar ─────────────────────────────────────────────────────────────────
function Calendar({ selectedDate, onSelect }) {
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const daysInMonth = getDaysInMonth(viewYear, viewMonth)
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth)

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1) }
    else setViewMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1) }
    else setViewMonth(m => m + 1)
  }

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 font-bold text-lg leading-none">‹</button>
        <span className="font-semibold text-gray-800 text-sm">{MONTHS[viewMonth]} {viewYear}</span>
        <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 font-bold text-lg leading-none">›</button>
      </div>
      <div className="grid grid-cols-7 mb-2">
        {DAYS.map(d => (
          <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />
          const iso = isoDate(viewYear, viewMonth, day)
          const isSelected = selectedDate === iso
          const isToday = iso === isoDate(today.getFullYear(), today.getMonth(), today.getDate())
          return (
            <button
              key={iso}
              onClick={() => onSelect(iso)}
              className={[
                'mx-auto w-8 h-8 flex items-center justify-center rounded-full text-sm transition-all',
                isSelected ? 'bg-[#2563EB] text-white font-semibold'
                  : isToday ? 'border border-[#2563EB] text-[#2563EB] font-semibold'
                  : 'text-gray-700 hover:bg-blue-50',
              ].join(' ')}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ─── Time Slot Button ─────────────────────────────────────────────────────────
function TimeSlotBtn({ label, available, selected, onClick }) {
  let cls = 'w-full py-3 rounded-xl text-sm font-medium transition-all border '
  if (!available)     cls += 'bg-[#545454]/10 text-[#545454] border-[#545454]/20 cursor-not-allowed'
  else if (selected)  cls += 'bg-[#508FF0] text-white border-[#508FF0]'
  else                cls += 'bg-white text-gray-800 border-gray-200 hover:border-[#508FF0] hover:bg-blue-50'

  return (
    <button onClick={() => available && onClick()} disabled={!available} className={cls}>
      {label}
    </button>
  )
}

// ─── Instructor Card ──────────────────────────────────────────────────────────
function InstructorCard({ teacher, selected, onClick }) {
  const name = teacher.fullname || teacher.name || 'Teacher'
  return (
    <button
      onClick={() => onClick(teacher._id)}
      className={[
        'w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left',
        selected ? 'bg-[#508FF0]/20 border-[#508FF0]' : 'bg-white border-gray-200 hover:bg-gray-50',
      ].join(' ')}
    >
      <div className="w-10 h-10 rounded-full bg-blue-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
        {teacher.avatar
          ? <img src={teacher.avatar} alt={name} className="w-full h-full object-cover" />
          : <span className="text-sm font-bold text-blue-600">{name[0]}</span>
        }
      </div>
      <span className={`text-sm font-medium ${selected ? 'text-[#2563EB]' : 'text-gray-800'}`}>{name}</span>
    </button>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
const ExtraLesson = () => {
  const [showBooking, setShowBooking] = useState(false)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTeacher, setSelectedTeacher] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [teachers, setTeachers] = useState([])
  const [availability, setAvailability] = useState([])
  const [loadingTeachers, setLoadingTeachers] = useState(false)
  const [loadingAvail, setLoadingAvail] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  // Teachers — faqat booking panel ochilganda yuklash
  useEffect(() => {
    if (!showBooking) return
    let cancelled = false
    setLoadingTeachers(true)
    setError(null)
    extraLessonsAPI
      .getSupportTeachers()
      .then(res => {
        if (cancelled) return
        const list = res.data?.data ?? res.data
        setTeachers(Array.isArray(list) ? list : [])
      })
      .catch(err => {
        if (cancelled) return
        const status = err?.response?.status
        if (status !== 401 && status !== 403) {
          setError(err?.response?.data?.message || 'Failed to load teachers.')
        }
        setTeachers([])
      })
      .finally(() => { if (!cancelled) setLoadingTeachers(false) })
    return () => { cancelled = true }
  }, [showBooking])

  // Availability — teacher + date tanlanganda
  useEffect(() => {
    if (!selectedTeacher || !selectedDate) {
      setAvailability([])
      setSelectedSlot(null)
      return
    }
    let cancelled = false
    setLoadingAvail(true)
    extraLessonsAPI
      .getAvailability(selectedTeacher, selectedDate)
      .then(res => {
        if (cancelled) return
        setAvailability(normalizeAvailabilitySlots(res.data))
        setSelectedSlot(null)
      })
      .catch(() => { if (!cancelled) setAvailability([]) })
      .finally(() => { if (!cancelled) setLoadingAvail(false) })
    return () => { cancelled = true }
  }, [selectedTeacher, selectedDate])

  const canBook = selectedDate && selectedTeacher && selectedSlot?.scheduledAt

  const handleBook = async () => {
    if (!canBook || submitting) return
    setSubmitting(true)
    setError(null)
    setSuccessMsg(null)
    try {
      await extraLessonsAPI.book({
        teacherId: selectedTeacher,
        scheduledAt: selectedSlot.scheduledAt,
      })
      setSuccessMsg('✅ Booking request submitted! Waiting for approval.')
      setShowBooking(false)
      setSelectedDate(null)
      setSelectedTeacher(null)
      setSelectedSlot(null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Booking failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F7F8]">

      {/* ── Tabs — NavLink to'g'ri ishlatish ── */}
      <div className="flex gap-10 pt-[62px] pl-[92px]">
        <NavLink to="/extra-lessons" end className={({ isActive }) => isActive ? activeTab : inactiveTab}>
          Upcoming
        </NavLink>
        <NavLink to="/extra-lessons/history" className={({ isActive }) => isActive ? activeTab : inactiveTab}>
          Booking history
        </NavLink>
      </div>
      <div className="ml-[74px] mt-[18px] w-[calc(100%-148px)] border-t border-[#E2E4E9]" />

      {/* ── Banners ── */}
      {successMsg && (
        <div className="mx-[74px] mt-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm">
          {successMsg}
        </div>
      )}
      {error && (
        <div className="mx-[74px] mt-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* ── Hero ── */}
      {!showBooking && (
        <div className="flex flex-col items-center pt-[101px] gap-4 pb-8">
          <img src={lesson} alt="lesson" className="w-40 h-40 object-contain" />
          <h2 className="text-xl font-bold text-gray-900">Academic support is here!</h2>
          <p className="text-gray-500 text-sm text-center leading-relaxed max-w-xs">
            Don't worry, review the topic you are struggling to understand
          </p>
          <button
            onClick={() => { setShowBooking(true); setError(null); setSuccessMsg(null) }}
            className="mt-2 px-8 py-3 bg-[#2563EB] text-white rounded-[20px] text-sm font-medium hover:bg-[#1d4ed8] transition-colors shadow-sm"
          >
            + Book an extra lesson
          </button>
        </div>
      )}

      {/* ── Booking Panel ── */}
      {showBooking && (
        <div className="mx-[74px] mt-8 mb-10 bg-white rounded-[20px] shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-9 py-6 border-b border-gray-100">
            <h1 className="text-lg font-bold text-gray-900">Book an extra lesson</h1>
            <button
              onClick={() => setShowBooking(false)}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 text-xl"
            >
              ×
            </button>
          </div>

          <div className="flex divide-x divide-gray-100">
            {/* Calendar */}
            <div className="flex-1 p-9">
              <p className="text-sm font-semibold text-gray-700 mb-5">Select Date</p>
              <Calendar selectedDate={selectedDate} onSelect={setSelectedDate} />
            </div>

            {/* Instructor + Time */}
            <div className="w-[320px] p-9 flex flex-col gap-7">
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-3">Select Instructor</p>
                {loadingTeachers ? (
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <div className="w-4 h-4 border-2 border-blue-300 border-t-transparent rounded-full animate-spin" />
                    Loading teachers…
                  </div>
                ) : teachers.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No support teachers assigned yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {teachers.map(t => (
                      <InstructorCard
                        key={t._id}
                        teacher={t}
                        selected={selectedTeacher === t._id}
                        onClick={(id) => { setSelectedTeacher(id); setSelectedSlot(null) }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {selectedTeacher && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-3">Select Time</p>
                  {loadingAvail ? (
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <div className="w-4 h-4 border-2 border-blue-300 border-t-transparent rounded-full animate-spin" />
                      Loading slots…
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {availability.map(slot => (
                        <TimeSlotBtn
                          key={slot.scheduledAt || slot.localTime}
                          label={slot.localTime || slot.scheduledAt || '—'}
                          available={slot.isFree === true}
                          selected={selectedSlot?.scheduledAt === slot.scheduledAt}
                          onClick={() => setSelectedSlot(slot)}
                        />
                      ))}
                    </div>
                  )}
                  {!loadingAvail && selectedDate && availability.length === 0 && (
                    <p className="text-xs text-gray-400 mt-2 italic">No available slots for this date.</p>
                  )}
                </div>
              )}

              <button
                onClick={handleBook}
                disabled={!canBook || submitting}
                className={[
                  'w-full py-3 rounded-xl text-sm font-semibold transition-all mt-auto',
                  canBook && !submitting
                    ? 'bg-[#2563EB] text-white hover:bg-[#1d4ed8] shadow-sm'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed',
                ].join(' ')}
              >
                {submitting
                  ? <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
                      Booking…
                    </span>
                  : 'Confirm Booking'
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ExtraLesson