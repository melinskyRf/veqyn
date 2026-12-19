# VEQYN

Portal de apresentação de recursos de desempenho com acesso pelo Discord.

## Como explorar

O componente SiteGuard controla a entrada. A rota `/callback` recebe o retorno do Discord e restaura a navegação do visitante.

## Desenvolvimento local

O projeto usa React, TypeScript e TanStack Start e Nitro. Use Node.js 22.13+ e npm. Na raiz do repositório, execute

```sh
npm ci --legacy-peer-deps
cp .env.example .env
```

Preencha o arquivo local conforme o [modelo](.env.example). Mantenha chaves privadas no servidor. Variáveis com prefixo `VITE_` ficam visíveis no navegador.

Inicie com `npm run dev` e abra o endereço indicado pelo terminal.

## Onde alterar

- [Estrutura da aplicação](src/routes/__root.tsx)
- [`src/lib/discord-auth.ts`](src/lib/discord-auth.ts)
- [Dependências e comandos](package.json)

Configure o mesmo identificador de aplicativo em `src/lib/discord-auth.ts` e `src/routes/api/public/discord-exchange.ts`. Registre a URL de retorno com `/callback` e defina `DISCORD_CLIENT_SECRET` somente no servidor. Para a lista de espera, aplique a migração em `supabase/migrations` em um banco de teste. O estado local de login serve à interface. Autorizações de dados devem ser validadas no servidor.

## Validação e publicação

Use `npm run lint` para verificar o código. Gere a versão de produção com `npm run build`. Execute `node .output/server/index.mjs` em um ambiente Node com as variáveis configuradas.
