import { useEffect } from 'react'
export default function Splash({ onFinish }){
  useEffect(()=>{ const t=setTimeout(onFinish, 3000); return ()=>clearTimeout(t); },[])
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-emerald-600 to-green-800 text-white">
      <img src="/splash.jpg" alt="Splash" className="w-40 h-40 rounded-full shadow-lg mb-4"/>
      <h1 className="text-4xl font-bold mb-2">قرآن پاک</h1>
      <p className="opacity-90">ترجمہ و تفسیر کے ساتھ</p>
    </div>
  )
}
