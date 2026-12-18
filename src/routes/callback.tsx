import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Sparkles, Loader2, User, LogOut } from 'lucide-react'
import { motion } from 'framer-motion'
import { setDiscordUser, clearDiscordUser, takePostLoginRedirect } from '@/lib/discord-auth'

export const Route = createFileRoute('/callback')({
  component: CallbackPage,
})

function CallbackPage() {
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'exchanging' | 'fetching' | 'success'>('exchanging')
  const [userData, setUserData] = useState<any>(null)
  const navigate = useNavigate()
  
  const [lang, setLang] = useState<'en' | 'pt'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('neone_lang');
      return (saved === 'pt' || saved === 'en') ? saved : 'en';
    }
    return 'en';
  });

  const t = {
    authError: lang === 'en' ? 'Authentication Error' : 'Erro de Autenticação',
    backHome: lang === 'en' ? 'Back to Home' : 'Voltar para Home',
    discordId: lang === 'en' ? 'Discord ID' : 'ID do Discord',
    continue: lang === 'en' ? 'Continue to Platform' : 'Continuar para Plataforma',
    signOut: lang === 'en' ? 'Sign Out' : 'Sair',
    authenticating: lang === 'en' ? 'Authenticating...' : 'Autenticando...',
    fetchingProfile: lang === 'en' ? 'Fetching User Profile...' : 'Buscando Perfil do Usuário...',
    waitDiscord: lang === 'en' ? 'Please wait while we connect with Discord.' : 'Por favor aguarde enquanto nos conectamos ao Discord.',
  };

  useEffect(() => {
    const handleAuth = async () => {
      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')

      if (!code) {
        setError('No code provided from Discord.')
        return
      }

      try {
        setStatus('exchanging')
        const response = await fetch('/api/public/discord-exchange', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, redirect_uri: window.location.origin + '/callback' }),
        })

        if (!response.ok) {
          const errData = await response.json()
          throw new Error(errData.error || 'Failed to exchange code')
        }

        const { access_token } = await response.json()
        
        setStatus('fetching')
        const userResponse = await fetch('https://discord.com/api/v9/users/@me', {
          headers: { Authorization: `Bearer ${access_token}` },
        })

        if (!userResponse.ok) throw new Error('Failed to fetch user data from Discord')
        
        const discordUser = await userResponse.json()
        setUserData(discordUser)
        setDiscordUser(discordUser)
        setStatus('success')

        const dest = takePostLoginRedirect()
        if (dest && dest !== '/callback') {
          window.location.replace(dest)
          return
        }

        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
          // Check if user exists in auth.users by email or link this Discord account
          const { data: signInData, error: signInError } = await supabase.auth.signInWithIdToken({
            provider: 'discord',
            token: access_token,
          })
          
          if (signInError) {
            console.error('Supabase Discord sign-in error:', signInError)
            // If ID token flow isn't available, we'd typically use the discord-exchange logic 
            // but here we are just fetching Discord profile.
            // For a production app, you'd use supabase.auth.signInWithOAuth() 
            // but the user wants a custom flow.
          }
        }

      } catch (err: any) {
        console.error('Auth error:', err)
        setError(err.message)
      }
    }

    handleAuth()
  }, [])

  const handleLogout = () => {
    clearDiscordUser()
    navigate({ to: '/' })
  }

  return (
    <div className="min-h-screen bg-[#02040C] text-white flex flex-col items-center justify-center p-6 font-sans">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] opacity-30" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md glass-thick p-8 rounded-3xl border border-white/10 text-center"
      >
        <div className="flex justify-center mb-8">
          <Sparkles className="text-primary" size={40} />
        </div>

        {error ? (
          <div className="space-y-4">
            <h1 className="text-2xl font-bold text-red-400">{t.authError}</h1>
            <p className="text-secondary-foreground opacity-70">{error}</p>
            <button 
              onClick={() => navigate({ to: '/' })}
              className="w-full bg-white/5 border border-white/10 py-3 rounded-xl hover:bg-white/10 transition-colors"
            >
              {t.backHome}
            </button>
          </div>
        ) : status === 'success' && userData ? (
          <div className="space-y-6">
            <div className="relative inline-block">
              {userData.avatar ? (
                <img 
                  src={`https://cdn.discordapp.com/avatars/${userData.id}/${userData.avatar}.png?size=128`} 
                  alt={userData.username}
                  className="size-24 rounded-full border-4 border-primary/30 shadow-[0_0_20px_rgba(142,164,255,0.3)] mx-auto"
                />
              ) : (
                <div className="size-24 rounded-full bg-primary/20 border-4 border-primary/30 flex items-center justify-center mx-auto">
                  <User size={40} className="text-primary" />
                </div>
              )}
            </div>
            
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight">
                {userData.global_name || userData.username}
              </h1>
              <p className="text-primary font-medium">@{userData.username}</p>
              <p className="text-[10px] text-secondary-foreground opacity-40 font-mono mt-2 uppercase tracking-widest">{t.discordId}: {userData.id}</p>
            </div>

            <div className="pt-4 space-y-3">
              <button 
                onClick={() => navigate({ to: '/dashboard' })}
                className="w-full bg-white text-black py-4 rounded-xl font-bold text-sm hover:bg-white/90 transition-all active:scale-95 shadow-[0_10px_20px_rgba(255,255,255,0.1)]"
              >
                {t.continue}
              </button>
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 text-secondary-foreground hover:text-white transition-colors text-[10px] font-bold uppercase tracking-[0.2em] pt-4"
              >
                <LogOut size={14} />
                {t.signOut}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Loader2 className="size-10 text-primary animate-spin mx-auto" />
            <h1 className="text-xl font-bold tracking-tight">
              {status === 'exchanging' ? t.authenticating : t.fetchingProfile}
            </h1>
            <p className="text-secondary-foreground opacity-60 text-sm">
              {t.waitDiscord}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  )
}
