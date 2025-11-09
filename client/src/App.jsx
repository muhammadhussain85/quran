import { useEffect, useState } from 'react'
import axios from 'axios'
import Splash from './Splash.jsx'

function useDark() {
  const [dark, setDark] = useState(localStorage.getItem('dark') === 'true')
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('dark', dark)
  }, [dark])
  return [dark, setDark]
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [dark, setDark] = useDark()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [tafsirs, setTafsirs] = useState([])
  const [surahs, setSurahs] = useState([])
  const [ayahs, setAyahs] = useState([])
  const [selectedTafseer, setSelectedTafseer] = useState('moin')
  const [selectedSurah, setSelectedSurah] = useState('')
  const [selectedAyah, setSelectedAyah] = useState('')
  const [content, setContent] = useState(null)

  const defaultArabicFont = 'KFGQPC Uthmanic Script HAFS'
  const defaultUrduFont = 'Alvi Nastaleeq'

  const [arabicFont, setArabicFont] = useState(
    localStorage.getItem('arabicFont') || defaultArabicFont
  )
  const [urduFont, setUrduFont] = useState(
    localStorage.getItem('urduFont') || defaultUrduFont
  )

  const [arabicSize, setArabicSize] = useState(
    parseFloat(localStorage.getItem('arabicSize')) || 2.4
  )
  const [urduSize, setUrduSize] = useState(
    parseFloat(localStorage.getItem('urduSize')) || 1.6
  )

  // Save preferences
  useEffect(() => localStorage.setItem('arabicFont', arabicFont), [arabicFont])
  useEffect(() => localStorage.setItem('urduFont', urduFont), [urduFont])
  useEffect(() => localStorage.setItem('arabicSize', arabicSize), [arabicSize])
  useEffect(() => localStorage.setItem('urduSize', urduSize), [urduSize])

  // Defaults
  useEffect(() => {
    if (!localStorage.getItem('arabicFont'))
      localStorage.setItem('arabicFont', defaultArabicFont)
    if (!localStorage.getItem('urduFont'))
      localStorage.setItem('urduFont', defaultUrduFont)
  }, [])

  useEffect(() => {
    axios.get('/api/tafsirs').then((r) => setTafsirs(r.data))
    axios.get('/api/surahs').then((r) => setSurahs(r.data))
  }, [])

  useEffect(() => {
    if (selectedSurah)
      axios
        .get(`/api/surahs/${selectedSurah}/ayahs`)
        .then((r) => setAyahs(r.data.ayahs))
  }, [selectedSurah])

  useEffect(() => {
    if (selectedAyah)
      axios
        .get('/api/ayah', {
          params: {
            chapter: selectedSurah,
            verse: selectedAyah,
            tafseer: selectedTafseer,
          },
        })
        .then((r) => setContent(r.data))
        .catch(() => setContent({ error: 'Not found' }))
  }, [selectedAyah, selectedTafseer])

  if (showSplash) return <Splash onFinish={() => setShowSplash(false)} />

  return (
    <>
      <div className="min-h-screen p-6 max-w-5xl mx-auto space-y-6 relative">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">قرآن پاک — ترجمہ و تفسیر</h1>
          <div className="flex items-center gap-3">
            <button
              className="btn bg-emerald-600 text-white rounded-lg px-4 py-2"
              onClick={() => setSettingsOpen(true)}
            >
              ⚙️ ترتیبات
            </button>
          </div>
        </header>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="card">
            <h2 className="font-semibold mb-2">سورت منتخب کریں</h2>
            <select
              className="select w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border rounded-lg p-2"
              value={selectedSurah}
              onChange={(e) => {
                setSelectedSurah(e.target.value)
                setSelectedAyah('')
                setContent(null)
              }}
            >
              <option value="">—</option>
              {surahs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="card">
            <h2 className="font-semibold mb-2">آیت منتخب کریں</h2>
            <select
              className="select w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border rounded-lg p-2"
              value={selectedAyah}
              onChange={(e) => setSelectedAyah(e.target.value)}
              disabled={!ayahs.length}
            >
              <option value="">—</option>
              {ayahs.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className="card">
            <h2 className="font-semibold mb-2">تفسیر منتخب کریں</h2>
            <select
              className="select w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border rounded-lg p-2"
              value={selectedTafseer}
              onChange={(e) => setSelectedTafseer(e.target.value)}
            >
              {tafsirs.map((t) => (
                <option key={t.file} value={t.base}>
                  {t.label}
                </option>
              ))}
            </select>
            <p className="text-xs mt-2 opacity-70">
              نئی .db فائل کو server/databases میں رکھیں اور سرور ری‌اسٹارٹ کریں۔
            </p>
          </div>
        </div>

        {content && (
          <section className="grid md:grid-cols-2 gap-4">
            {/* Quran Arabic */}
            <div className="card md:col-span-2 relative">
              <h3 className="font-semibold mb-2 text-right">قرآن عربی</h3>
              <p
                dir="rtl"
                className="text-right"
                style={{
                  fontFamily: arabicFont,
                  fontSize: `${arabicSize}rem`,
                  lineHeight: `${arabicSize + 0.6}rem`,
                  marginBottom: '2.5rem',
                }}
              >
                {content.arabic || '—'}
              </p>
              <div className="absolute bottom-4 left-4 flex gap-4">
                <button
                  className="btn bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 px-5 py-2 rounded-lg disabled:opacity-50"
                  disabled={!selectedAyah || selectedAyah === '1'}
                  onClick={() => {
                    const prev = Number(selectedAyah) - 1
                    if (prev >= 1) setSelectedAyah(String(prev))
                  }}
                >
                  ◀️ پچھلی آیت
                </button>
                <button
                  className="btn bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg disabled:opacity-50"
                  disabled={!selectedAyah || selectedAyah === String(ayahs.length)}
                  onClick={() => {
                    const next = Number(selectedAyah) + 1
                    if (next <= ayahs.length) setSelectedAyah(String(next))
                  }}
                >
                  اگلی آیت ▶️
                </button>
              </div>
            </div>

            {/* Translation */}
            <div className="card">
              <h3 className="font-semibold">ترجمہ</h3>
              <p
                dir="rtl"
                style={{
                  fontFamily: urduFont,
                  fontSize: `${urduSize}rem`,
                  lineHeight: '2.5rem',
                }}
              >
                {content.translation}
              </p>
            </div>

            {/* Tafseer */}
           <div className="card">
  <h3 className="font-semibold">تفسیر</h3>
  <p dir="rtl" className="leading-8">
    {content.tafseer
      ?.split(/(\s+)/)
      .map((part, i) => {
        const hasAerab = /[\u064B-\u0652]/.test(part)
        const hasArabic = /[\u0600-\u06FF]/.test(part)

        let fontStyle = {
          fontFamily: urduFont,
          fontSize: `${urduSize}rem`,
        }

        // if part contains Arabic characters + aerab → use Arabic font but same size
        if (hasArabic && hasAerab) {
          fontStyle = {
            fontFamily: arabicFont,
            fontSize: `${urduSize}rem`,
          }
        }

        return (
          <span key={i} style={fontStyle}>
            {part}
          </span>
        )
      })}
  </p>
</div>

          </section>
        )}
      </div>

      {/* Overlay */}
      {settingsOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[9990]"
          onClick={() => setSettingsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-screen w-80 bg-white dark:bg-gray-800 shadow-2xl transform transition-transform duration-300 z-[9999] ${
          settingsOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b dark:border-gray-700">
          <h2 className="text-lg font-bold">ترتیبات</h2>
          <button onClick={() => setSettingsOpen(false)} className="text-xl">
            ❌
          </button>
        </div>

        <div className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-4rem)]">
          {/* Arabic Settings */}
          <div>
            <h3 className="font-semibold mb-2">عربی متن</h3>
            <label className="block mb-1 text-sm opacity-80">فونٹ منتخب کریں</label>
            <select
              className="w-full border rounded-md p-2 bg-transparent dark:border-gray-600"
              value={arabicFont}
              onChange={(e) => setArabicFont(e.target.value)}
            >
              <option value="KFGQPC Uthmanic Script HAFS">
                KFGQPC Uthmanic Script (Default)
              </option>
              <option value="Muhammadi">Muhammadi</option>
              <option value="Quran">Quran</option>
              <option value="Amiri">Amiri</option>
            </select>

            <label className="block mt-4 mb-1 text-sm opacity-80">سائز</label>
            <input
              type="range"
              min="1.5"
              max="3.5"
              step="0.1"
              value={arabicSize}
              onChange={(e) => setArabicSize(parseFloat(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          {/* Urdu Settings */}
          <div className="pt-4 border-t dark:border-gray-700">
            <h3 className="font-semibold mb-2">اردو ترجمہ و تفسیر</h3>
            <label className="block mb-1 text-sm opacity-80">فونٹ منتخب کریں</label>
            <select
              className="w-full border rounded-md p-2 bg-transparent dark:border-gray-600"
              value={urduFont}
              onChange={(e) => setUrduFont(e.target.value)}
            >
              <option value="Alvi Nastaleeq">Alvi Nastaleeq (Default)</option>
              <option value="Jameel Noori Nastaleeq">
                Jameel Noori Nastaleeq
              </option>
              <option value="Noto Nastaliq Urdu">Noto Nastaliq Urdu</option>
            </select>

            <label className="block mt-4 mb-1 text-sm opacity-80">سائز</label>
            <input
              type="range"
              min="1"
              max="2.5"
              step="0.1"
              value={urduSize}
              onChange={(e) => setUrduSize(parseFloat(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          {/* Mode */}
          <div className="pt-4 border-t dark:border-gray-700">
            <button
              onClick={() => setDark((d) => !d)}
              className="w-full btn bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {dark ? 'لائٹ موڈ' : 'ڈارک موڈ'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
