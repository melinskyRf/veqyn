import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

export const Route = createFileRoute('/api/public/discord-exchange')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json()
          const { code, redirect_uri } = z.object({
            code: z.string(),
            redirect_uri: z.string(),
          }).parse(body)

          const client_id = "1535822114928599101"
          const client_secret = process.env['DISCORD_CLIENT_SECRET']

          if (!client_secret) {
            return new Response(JSON.stringify({ error: 'DISCORD_CLIENT_SECRET not configured on server' }), { 
              status: 500,
              headers: { 'Content-Type': 'application/json' }
            })
          }

          const params = new URLSearchParams({
            client_id,
            client_secret,
            grant_type: 'authorization_code',
            code,
            redirect_uri,
          })

          const response = await fetch('https://discord.com/api/oauth2/token', {
            method: 'POST',
            body: params,
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          })

          const data = await response.json()

          if (!response.ok) {
            return new Response(JSON.stringify({ error: data.error_description || data.error || 'Discord exchange failed' }), { 
              status: response.status,
              headers: { 'Content-Type': 'application/json' }
            })
          }

          return new Response(JSON.stringify(data), {
            headers: { 'Content-Type': 'application/json' }
          })
        } catch (error: any) {
          return new Response(JSON.stringify({ error: error.message }), { 
            status: 400,
            headers: { 'Content-Type': 'application/json' }
          })
        }
      }
    }
  }
})
