# Plan - Games Waiting List

Implement a "Notify Me" form for VEQYN Games inside the Products panel, saving emails to the database and showing instant confirmation.

## User Review Required

> [!IMPORTANT]
> This will add a simple email capture system. The emails will be stored securely in the database.

## Proposed Changes

### Database (Supabase)
- Create `waiting_list` table.
- Enable RLS for anonymous inserts.
- Add necessary grants.

### Frontend
#### `src/routes/index.tsx`
- Add `notifyMe`, `emailPlaceholder`, `joinWaitingList`, `thanksForJoining`, `alreadyJoined`, `errorJoining` to the translation system.
- Create `WaitingListForm` sub-component.
- Insert the form into the `Products Panel` (VEQYN Games) below the "Coming Soon" grid.

## Technical Details

### Database Migration
```sql
CREATE TABLE public.waiting_list (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    email text NOT NULL UNIQUE,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

GRANT INSERT ON public.waiting_list TO anon, authenticated;
GRANT SELECT ON public.waiting_list TO service_role;

ALTER TABLE public.waiting_list ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can join the waiting list"
ON public.waiting_list
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
```

### Component Logic
- Use `supabase.from('waiting_list').insert({ email })`.
- Handle `23505` (unique constraint violation) as a "already joined" success state to the user.
- Add loading state during submission.
- Use `framer-motion` for success message animation.
