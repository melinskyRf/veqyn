CREATE TABLE public.waiting_list (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    email text NOT NULL UNIQUE,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

GRANT INSERT ON public.waiting_list TO anon, authenticated;
GRANT ALL ON public.waiting_list TO service_role;

ALTER TABLE public.waiting_list ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can join the waiting list"
ON public.waiting_list
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
