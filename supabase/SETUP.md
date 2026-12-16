# Supabase Realtime setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the project's Connect dialog.
4. Restart Expo with `npx expo start`.
5. Enable Realtime public channels in the Supabase project's Realtime settings.

The client uses public Realtime channels named from the room code. Do not put a
Supabase secret key in the app. This first version keeps room and game state in
Realtime only: rooms are not persisted, and host-authoritative scoring is a
prototype rather than a cheat-resistant server implementation.
