import { useState, useEffect, useRef } from 'react'
import { groupsAPI, lessonsAPI } from '../Api/api'
import { BASE_URL } from '../Api/api'
import axios from 'axios'
import { store } from '../redux/store'
import {
  BookOpen, ChevronRight, Upload, Link2, FileText,
  CheckCircle2, Clock, AlertCircle, X, Loader2,
  GraduationCap, ArrowLeft, Send, Paperclip,
  ChevronLeft, Users, Calendar, Search
} from 'lucide-react'

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

// ─── Modal ────────────────────────────────────────────────────────────────────
const Modal = ({ onClose, children, size = 'md' }) => {
  const sizeMap = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' }
  return (
    <div className='fixed inset-0 z-50 flex items-end sm:items-center justify-center'>
      <div className='absolute inset-0 bg-black/50 backdrop-blur-[2px]' onClick={onClose} />
      <div className={`relative bg-white w-full ${sizeMap[size]} rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[92dvh] overflow-y-auto`}>
        {children}
      </div>
    </div>
  )
}

const ModalHeader = ({ title, subtitle, onClose }) => (
  <div className='sticky top-0 z-10 flex items-center justify-between bg-white px-5 py-4 border-b border-gray-100 rounded-t-2xl'>
    <div>
      <h2 className='text-[15px] font-semibold text-gray-800'>{title}</h2>
      {subtitle && <p className='text-xs text-gray-400 mt-0.5'>{subtitle}</p>}
    </div>
    <button onClick={onClose} className='w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors'>
      <X className='w-4 h-4' />
    </button>
  </div>
)

const AlertBanner = ({ text, type }) => (
  <div className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm border ${type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
    <AlertCircle className='w-4 h-4 shrink-0 mt-0.5' />
    {text}
  </div>
)

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const map = {
    active:    { cls: 'bg-emerald-50 text-emerald-700', label: 'Active' },
    inactive:  { cls: 'bg-gray-100 text-gray-600',      label: 'Inactive' },
    completed: { cls: 'bg-blue-50 text-blue-700',       label: 'Completed' },
    planned:   { cls: 'bg-blue-50 text-blue-700',       label: 'Planned' },
  }
  const s = map[status] || map.active
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${s.cls}`}>
      {s.label}
    </span>
  )
}

// ─── Group Card Skeleton ──────────────────────────────────────────────────────
const GroupCardSkeleton = () => (
  <div className='bg-white rounded-xl shadow-sm border border-gray-100 p-5 animate-pulse'>
    {/* header */}
    <div className='flex justify-between items-start mb-3'>
      <div className='flex-1 min-w-0 pr-3'>
        <div className='h-4 bg-gray-200 rounded-md w-3/4 mb-2' />
        <div className='h-3 bg-gray-100 rounded-md w-1/2' />
      </div>
      <div className='h-5 w-16 bg-gray-100 rounded-md shrink-0' />
    </div>
    {/* rows */}
    <div className='space-y-2 mb-3'>
      <div className='flex items-center gap-2'>
        <div className='w-3.5 h-3.5 bg-gray-200 rounded shrink-0' />
        <div className='h-3 bg-gray-100 rounded-md w-2/3' />
      </div>
      <div className='flex items-center gap-2'>
        <div className='w-3.5 h-3.5 bg-gray-200 rounded shrink-0' />
        <div className='h-3 bg-gray-100 rounded-md w-1/2' />
      </div>
      <div className='flex items-center gap-2'>
        <div className='w-3.5 h-3.5 bg-gray-200 rounded shrink-0' />
        <div className='h-3 bg-gray-100 rounded-md w-1/3' />
      </div>
    </div>
    {/* schedule pills */}
    <div className='pt-3 border-t border-gray-50 flex gap-2'>
      <div className='h-5 w-20 bg-gray-100 rounded-md' />
      <div className='h-5 w-20 bg-gray-100 rounded-md' />
    </div>
  </div>
)

// ─── Lesson Row Skeleton ──────────────────────────────────────────────────────
const LessonRowSkeleton = () => (
  <div className='bg-white rounded-xl p-4 border border-gray-100 animate-pulse flex items-center gap-4'>
    {/* order badge */}
    <div className='w-10 h-10 bg-gray-200 rounded-xl shrink-0' />
    {/* text */}
    <div className='flex-1 min-w-0'>
      <div className='h-4 bg-gray-200 rounded-md w-1/2 mb-2' />
      <div className='h-3 bg-gray-100 rounded-md w-3/4' />
    </div>
    {/* right side */}
    <div className='flex items-center gap-2 shrink-0'>
      <div className='h-3 w-10 bg-gray-100 rounded-md' />
      <div className='w-4 h-4 bg-gray-100 rounded-md' />
    </div>
  </div>
)

// ─── Group Card ───────────────────────────────────────────────────────────────
const GroupCard = ({ group, onClick }) => (
  <div
    onClick={onClick}
    className='bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer'
  >
    <div className='p-5'>
      <div className='flex justify-between items-start mb-3'>
        <div className='flex-1 min-w-0'>
          <h3 className='font-bold text-sm text-gray-800 truncate'>{group.name}</h3>
          <p className='text-blue-500 text-xs mt-0.5'>{group.courseRef?.name || group.course}</p>
        </div>
        <StatusBadge status={group.status} />
      </div>

      <div className='space-y-1.5 text-xs text-gray-600 mb-3'>
        <div className='flex items-center gap-2'>
          <GraduationCap className='w-3.5 h-3.5 text-blue-400 shrink-0' />
          <span className='truncate'>{group.teacher?.fullname || '—'}</span>
        </div>
        <div className='flex items-center gap-2'>
          <Calendar className='w-3.5 h-3.5 text-blue-400 shrink-0' />
          <span>{fmt(group.startDate)} → {fmt(group.endDate)}</span>
        </div>
        <div className='flex items-center gap-2'>
          <Users className='w-3.5 h-3.5 text-blue-400 shrink-0' />
          <span>{group.studentsCount ?? 0} / {group.maxStudents} talaba</span>
        </div>
      </div>

      {group.schedule?.length > 0 && (
        <div className='pt-3 border-t border-gray-50 flex flex-wrap gap-1.5'>
          {group.schedule.map((s, i) => (
            <span key={i} className='inline-flex items-center gap-1 bg-blue-50 text-blue-700 rounded-md px-2 py-0.5 text-[11px] font-medium'>
              <Clock className='w-3 h-3' />
              {s.dayOfWeek?.slice(0, 3).toUpperCase()} {s.startTime}
            </span>
          ))}
        </div>
      )}

      {!group.schedule?.length && (
        <div className='pt-3 border-t border-gray-50 flex items-center justify-between'>
          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${
            group.status === 'active' ? 'bg-emerald-50 text-emerald-700'
            : group.status === 'planned' ? 'bg-blue-50 text-blue-700'
            : 'bg-gray-100 text-gray-600'}`}>
            {group.status}
          </span>
          <span className='text-[11px] text-gray-400'>{group.room || ''}</span>
        </div>
      )}
    </div>
  </div>
)

// ─── Lesson Row ───────────────────────────────────────────────────────────────
const LessonRow = ({ lesson, onClick }) => (
  <div
    onClick={onClick}
    className='bg-white rounded-xl border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer'
  >
    <div className='p-4 flex items-center gap-4'>
      <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm'>
        {lesson.order}
      </div>
      <div className='flex-1 min-w-0'>
        <p className='font-semibold text-sm text-gray-800 truncate'>{lesson.title}</p>
        {lesson.description && (
          <p className='text-xs text-gray-400 mt-0.5 line-clamp-1'>{lesson.description}</p>
        )}
      </div>
      <div className='flex items-center gap-2 shrink-0'>
        <span className='text-[11px] text-gray-400 flex items-center gap-1'>
          <Clock className='w-3 h-3' />{lesson.durationMinutes}m
        </span>
        {lesson.homeworkDocuments?.length > 0 && (
          <span className='inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200'>
            HW
          </span>
        )}
        <ChevronRight className='w-4 h-4 text-gray-300' />
      </div>
    </div>
  </div>
)

// ─── Homework Modal ───────────────────────────────────────────────────────────
const HomeworkModal = ({ lesson, group, onClose, onSuccess }) => {
  const [description, setDescription] = useState('')
  const [links, setLinks] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')
  const fileRef = useRef()

  const inputCls = 'w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition'

  const handleSubmit = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const { accessToken } = store.getState().auth
      const form = new FormData()
      form.append('description', description)
      form.append('groupId', group._id)
      if (links) form.append('links', links)
      if (file) form.append('document', file)

      await axios.post(
        `${BASE_URL}/api/homework/lessons/${lesson._id}/submissions`,
        form,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      )
      setResult('success')
      onSuccess?.()
    } catch (err) {
      setResult('error')
      setErrorMsg(err?.response?.data?.message || 'Failed to submit homework')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal onClose={onClose} size='md'>
      <ModalHeader
        title='Vazifani topshirish'
        subtitle={`${lesson.title} · ${group.name}`}
        onClose={onClose}
      />

      {result === 'success' ? (
        <div className='px-6 py-12 flex flex-col items-center gap-4'>
          <div className='w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center'>
            <CheckCircle2 className='w-8 h-8 text-emerald-500' />
          </div>
          <div className='text-center'>
            <p className='font-semibold text-gray-800 text-[15px]'>Muvaffaqiyatli topshirildi!</p>
            <p className='text-sm text-gray-400 mt-1'>Vazifa muvaffaqiyatli yuborildi.</p>
          </div>
          <button onClick={onClose}
            className='mt-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 transition-colors'>
            Yopish
          </button>
        </div>
      ) : (
        <div className='px-5 py-4 space-y-3'>
          {lesson.description && (
            <div className='bg-amber-50 border border-amber-200 text-amber-700 rounded-lg px-3 py-2.5 text-sm flex gap-2'>
              <AlertCircle className='w-4 h-4 shrink-0 mt-0.5 text-amber-500' />
              <span>{lesson.description}</span>
            </div>
          )}

          <div>
            <label className='block text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1'>
              Tavsif <span className='text-red-400'>*</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder='Vazifa haqida yozing...'
              className={`${inputCls} resize-none`}
            />
          </div>

          <div>
            <label className='text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1.5'>
              <Link2 className='w-3 h-3' /> Havola (ixtiyoriy)
            </label>
            <input
              type='text'
              value={links}
              onChange={e => setLinks(e.target.value)}
              placeholder='https://...'
              className={inputCls}
            />
          </div>

          <div>
            <label className='text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1.5'>
              <Paperclip className='w-3 h-3' /> Fayl (ixtiyoriy)
            </label>
            <input ref={fileRef} type='file' className='hidden' onChange={e => setFile(e.target.files[0])} />
            <button
              onClick={() => fileRef.current.click()}
              className='w-full px-3.5 py-2.5 rounded-lg border-2 border-dashed border-gray-200 text-sm text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center gap-2'
            >
              {file ? (
                <><FileText className='w-4 h-4 text-blue-500' /><span className='text-blue-600 font-medium truncate max-w-[200px]'>{file.name}</span></>
              ) : (
                <><Upload className='w-4 h-4' /><span>Fayl tanlash</span></>
              )}
            </button>
          </div>

          {result === 'error' && <AlertBanner text={errorMsg} type='error' />}

          <div className='flex gap-2.5 pt-1'>
            <button onClick={onClose}
              className='flex-1 py-2.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium transition-colors'>
              Bekor
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !description}
              className='flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg text-sm transition-colors flex items-center justify-center gap-2'
            >
              {loading ? (
                <><Loader2 className='w-4 h-4 animate-spin' />Yuklanmoqda...</>
              ) : (
                <><Send className='w-3.5 h-3.5' />Topshirish</>
              )}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

// ─── Main Lessons Component ───────────────────────────────────────────────────
const Lessons = () => {
  const [groups, setGroups]         = useState([])
  const [selectedGroup, setGroup]   = useState(null)
  const [lessons, setLessons]       = useState([])
  const [selectedLesson, setLesson] = useState(null)
  const [loadingGroups, setLG]      = useState(true)
  const [loadingLessons, setLL]     = useState(false)
  const [error, setError]           = useState(null)
  const [search, setSearch]         = useState('')

  // ── Fetch student's groups ──────────────────────────────────────────────────
  useEffect(() => {
    const ctrl = new AbortController()
    setLG(true)
    setError(null)
    groupsAPI.getMyGroups({ signal: ctrl.signal })
      .then(r => setGroups(r.data?.data || r.data || []))
      .catch(e => { if (e.name !== 'CanceledError') setError('Guruhlarni yuklashda xatolik') })
      .finally(() => setLG(false))
    return () => ctrl.abort()
  }, [])

  // ── Fetch lessons for selected group ───────────────────────────────────────
  useEffect(() => {
    if (!selectedGroup) return
    const ctrl = new AbortController()
    setLL(true)
    setLessons([])
    setError(null)
    const courseId = selectedGroup.courseRef?._id || selectedGroup.course
    const { accessToken } = store.getState().auth
    axios.get(`${BASE_URL}/api/courses/${courseId}/lessons`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: ctrl.signal,
    })
      .then(r => setLessons(r.data?.data || r.data || []))
      .catch(e => { if (e.name !== 'CanceledError') setError('Darslarni yuklashda xatolik') })
      .finally(() => setLL(false))
    return () => ctrl.abort()
  }, [selectedGroup])

  const filteredGroups = groups.filter(g =>
    (g.name || '').toLowerCase().includes(search.toLowerCase())
  )

  // ── GROUPS VIEW ─────────────────────────────────────────────────────────────
  if (!selectedGroup) {
    return (
      <div className='min-h-screen bg-gray-50 flex flex-col'>
        {/* Header */}
        <header className='bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex-shrink-0'>
          <div className='flex items-center justify-between gap-3 flex-wrap'>
            <div>
              <h1 className='text-base sm:text-lg font-bold text-gray-800 tracking-tight'>MENING GURUHLARIM</h1>
              <p className='hidden sm:block text-xs text-gray-400 mt-0.5'>Darslar va vazifalar</p>
            </div>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none' />
              <input
                type='text'
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder='Qidirish...'
                className='pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm placeholder-gray-400 w-44'
              />
            </div>
          </div>
        </header>

        <main className='flex-1 p-3 sm:p-4 lg:p-5'>
          {/* Stats */}
          <div className='grid grid-cols-2 gap-3 mb-4'>
            {/* Total groups stat — skeleton while loading */}
            <div className='bg-white rounded-xl border-l-4 border-blue-500 shadow-sm p-4 flex items-center justify-between'>
              <div>
                {loadingGroups
                  ? <div className='h-7 w-8 bg-gray-200 rounded-md animate-pulse mb-1' />
                  : <p className='text-2xl font-bold text-gray-800'>{groups.length}</p>
                }
                <p className='text-[11px] text-gray-500 font-medium uppercase tracking-wide mt-0.5'>Jami guruhlar</p>
              </div>
              <div className='bg-blue-50 rounded-xl w-10 h-10 flex items-center justify-center'>
                <Users className='w-5 h-5 text-blue-500' />
              </div>
            </div>

            {/* Filtered stat — skeleton while loading */}
            <div className='bg-white rounded-xl border-l-4 border-emerald-500 shadow-sm p-4 flex items-center justify-between'>
              <div>
                {loadingGroups
                  ? <div className='h-7 w-8 bg-gray-200 rounded-md animate-pulse mb-1' />
                  : <p className='text-2xl font-bold text-gray-800'>{filteredGroups.length}</p>
                }
                <p className='text-[11px] text-gray-500 font-medium uppercase tracking-wide mt-0.5'>Filtrlangan</p>
              </div>
              <div className='bg-emerald-50 rounded-xl w-10 h-10 flex items-center justify-center'>
                <GraduationCap className='w-5 h-5 text-emerald-500' />
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className='bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4 flex items-center gap-2'>
              <AlertCircle className='w-4 h-4 shrink-0' />{error}
            </div>
          )}

          {/* Groups grid — skeleton (6 cards) while loading, real cards after */}
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
            {loadingGroups ? (
              [...Array(6)].map((_, i) => <GroupCardSkeleton key={i} />)
            ) : filteredGroups.length === 0 ? (
              <div className='col-span-full flex flex-col items-center justify-center py-20 text-gray-400'>
                <GraduationCap className='w-10 h-10 mb-3 opacity-40' />
                <p className='font-medium text-sm'>Guruhlar topilmadi</p>
                <p className='text-xs mt-1'>Siz hech qanday guruhga qo'shilmagansiz.</p>
              </div>
            ) : (
              filteredGroups.map(g => (
                <GroupCard key={g._id} group={g} onClick={() => setGroup(g)} />
              ))
            )}
          </div>
        </main>
      </div>
    )
  }

  // ── LESSONS VIEW ────────────────────────────────────────────────────────────
  return (
    <div className='h-screen bg-gray-50 flex flex-col overflow-hidden'>
      {/* Header */}
      <div className='bg-white border-b border-gray-200 shadow-sm flex-shrink-0'>
        <div className='px-4 sm:px-6 py-4 flex items-center justify-between gap-3 flex-wrap'>
          <div className='flex items-center gap-3'>
            <button
              onClick={() => { setGroup(null); setLessons([]) }}
              className='p-1.5 hover:bg-gray-100 rounded-lg transition-colors'
            >
              <ChevronLeft className='w-5 h-5 text-gray-500' />
            </button>
            <BookOpen className='w-5 h-5 text-blue-500' />
            <div>
              <h1 className='text-sm font-bold text-gray-800 tracking-tight'>DARSLAR</h1>
              <p className='text-xs text-gray-400'>{selectedGroup.name}</p>
            </div>
          </div>
          <StatusBadge status={selectedGroup.status} />
        </div>
      </div>

      <div className='px-4 sm:px-6 py-4 flex-1 flex flex-col overflow-hidden'>
        {/* Stats */}
        <div className='grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 flex-shrink-0'>
          {[
            { label: 'Kurs',       value: selectedGroup.courseRef?.name || selectedGroup.course || '—', border: 'border-blue-500',    color: 'text-blue-600'   },
            { label: "O'qituvchi", value: selectedGroup.teacher?.fullname || '—',                        border: 'border-indigo-500',  color: 'text-indigo-600' },
            { label: 'Darslar',    value: loadingLessons ? null : `${lessons.length} ta`,                border: 'border-emerald-500', color: 'text-emerald-600'},
            { label: 'Xona',       value: selectedGroup.room || '—',                                     border: 'border-orange-500',  color: 'text-orange-500' },
          ].map(({ label, value, border, color }) => (
            <div key={label} className={`bg-white rounded-xl border-l-4 ${border} shadow-sm p-3`}>
              <p className='text-[10px] text-gray-400 font-medium uppercase tracking-wide mb-1'>{label}</p>
              {value === null
                ? <div className='h-4 w-12 bg-gray-200 rounded-md animate-pulse' />
                : <p className={`text-sm font-bold ${color} leading-tight truncate`}>{value}</p>
              }
            </div>
          ))}
        </div>

        {/* Schedule tags */}
        {selectedGroup.schedule?.length > 0 && (
          <div className='flex items-center gap-2 mb-3 flex-shrink-0 flex-wrap'>
            {selectedGroup.schedule.map((s, i) => (
              <span key={i} className='inline-flex items-center gap-1 bg-blue-50 text-blue-700 rounded-md px-2 py-0.5 text-[11px] font-medium'>
                <Calendar className='w-3 h-3' />{s.dayOfWeek} · {s.startTime} · {s.durationMinutes}min
              </span>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className='bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-3 flex-shrink-0 flex items-center gap-2'>
            <AlertCircle className='w-4 h-4 shrink-0' />{error}
          </div>
        )}

        {/* Lessons list — skeleton (6 rows) while loading, real rows after */}
        <div className='flex-1 overflow-y-auto'>
          <div className='flex flex-col gap-2.5 pb-4'>
            {loadingLessons ? (
              [...Array(6)].map((_, i) => <LessonRowSkeleton key={i} />)
            ) : lessons.length === 0 ? (
              <div className='flex flex-col items-center justify-center py-20 text-gray-400'>
                <BookOpen className='w-10 h-10 mb-3 opacity-40' />
                <p className='font-medium text-sm'>Darslar yo'q</p>
                <p className='text-xs mt-1'>Bu guruh uchun darslar hali qo'shilmagan.</p>
              </div>
            ) : (
              lessons.map(l => (
                <LessonRow key={l._id} lesson={l} onClick={() => setLesson(l)} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Homework modal */}
      {selectedLesson && selectedGroup && (
        <HomeworkModal
          lesson={selectedLesson}
          group={selectedGroup}
          onClose={() => setLesson(null)}
          onSuccess={() => {}}
        />
      )}
    </div>
  )
}

export default Lessons