import React, { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { extraLessonsAPI } from '../Api/api'

// ─── Tab styles ───────────────────────────────────────────────────────────────
const activeTab   = 'text-[#0058EB] border-b-2 border-[#0058EB] pb-1 text-sm font-medium no-underline'
const inactiveTab = 'text-gray-500 text-sm pb-1 hover:text-gray-700 no-underline'

// ─── Status badge ─────────────────────────────────────────────────────────────
const STATUS_MAP = {
  pending:   { label: 'Pending',   bg: '#FEF9C3', color: '#854D0E', dot: '#EAB308' },
  approved:  { label: 'Approved',  bg: '#F0FDF4', color: '#166534', dot: '#22C55E' },
  denied:    { label: 'Denied',    bg: '#FEF2F2', color: '#991B1B', dot: '#EF4444' },
  completed: { label: 'Completed', bg: '#EFF6FF', color: '#1E40AF', dot: '#3B82F6' },
}

function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return '—'
  const day   = String(d.getDate()).padStart(2, '0')
  const month = d.toLocaleString('en', { month: 'short' })
  const year  = d.getFullYear()
  return `${day} ${month} ${year}`
}

function EmptyState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '96px 0', gap: 12 }}>
      <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>
        📋
      </div>
      <p style={{ margin: 0, fontWeight: 600, color: '#374151' }}>No booking history yet</p>
      <p style={{ margin: 0, fontSize: 14, color: '#9CA3AF' }}>Your past extra lesson bookings will appear here.</p>
    </div>
  )
}

export default function History() {
  const [lessons, setLessons]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [error,   setError]     = useState(null)

  useEffect(() => {
    let cancelled = false
    extraLessonsAPI
      .getMyLessons()
      .then(res => {
        if (cancelled) return
        const raw  = res.data
        const list = Array.isArray(raw) ? raw
          : Array.isArray(raw?.data)    ? raw.data
          : Array.isArray(raw?.lessons) ? raw.lessons
          : []
        setLessons(list)
      })
      .catch(err => {
        if (cancelled) return
        console.error('History error:', err)
        setError('Failed to load booking history.')
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#F5F7F8' }}>

      {/* ── Tabs ── */}
      <div className="flex gap-10 pt-[62px] pl-[92px]">
        <NavLink to="/extra-lessons" end className={({ isActive }) => isActive ? activeTab : inactiveTab}>
          Upcoming
        </NavLink>
        <NavLink to="/extra-lessons/history" className={({ isActive }) => isActive ? activeTab : inactiveTab}>
          Booking history
        </NavLink>
      </div>
      <div className="ml-[74px] mt-[18px] w-[calc(100%-148px)] border-t border-[#E2E4E9]" />

      {/* ── Card ── */}
      <div style={{ margin: '32px 74px', background: '#fff', borderRadius: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #F3F4F6' }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#111827' }}>Booking History</h2>
          {!loading && lessons.length > 0 && (
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#9CA3AF' }}>
              {lessons.length} lesson{lessons.length !== 1 ? 's' : ''} total
            </p>
          )}
        </div>

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '96px 0' }}>
            <div style={{ width: 24, height: 24, borderRadius: '50%', border: '2px solid #2563EB', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
          </div>
        )}

        {!loading && error && (
          <div style={{ padding: '32px 24px', color: '#DC2626', fontSize: 14 }}>{error}</div>
        )}

        {!loading && !error && lessons.length === 0 && <EmptyState />}

        {!loading && !error && lessons.length > 0 && lessons.map((lesson, idx) => {
          const teacherName =
            (lesson.teacher && (lesson.teacher.fullname || lesson.teacher.name)) ||
            lesson.teacherName || '—'

          const statusCfg = STATUS_MAP[lesson.status] || {
            label: lesson.status || 'Pending', bg: '#F9FAFB', color: '#374151', dot: '#9CA3AF'
          }

          return (
            <div
              key={lesson._id || idx}
              style={{
                display: 'flex', alignItems: 'center', gap: 16,
                padding: '16px 24px',
                borderBottom: idx < lessons.length - 1 ? '1px solid #F3F4F6' : 'none',
              }}
            >
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#DBEAFE', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {lesson.teacher?.avatar
                  ? <img src={lesson.teacher.avatar} alt={teacherName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 14, fontWeight: 700, color: '#2563EB' }}>{teacherName !== '—' ? teacherName[0].toUpperCase() : 'T'}</span>
                }
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{teacherName}</p>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9CA3AF' }}>
                  {formatDate(lesson.date || lesson.scheduledAt || lesson.createdAt)}
                  {lesson.timeSlot ? ` · ${lesson.timeSlot}` : ''}
                </p>
              </div>

              {lesson.topic && (
                <p style={{ margin: 0, fontSize: 12, color: '#6B7280', maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {lesson.topic}
                </p>
              )}

              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 999, background: statusCfg.bg, color: statusCfg.color, fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusCfg.dot, flexShrink: 0 }} />
                {statusCfg.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}