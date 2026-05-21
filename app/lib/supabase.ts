import { createClient } from '@supabase/supabase-js';

// Initialize database client
const supabaseUrl = 'https://hrjefboxcmgzkmdglvtx.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjgxOTM1M2QyLTdlODYtNDMxMC05MDcwLTFmYzg4ZmM1MjQ1NSJ9.eyJwcm9qZWN0SWQiOiJocmplZmJveGNtZ3prbWRnbHZ0eCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzc5MDk4NjU4LCJleHAiOjIwOTQ0NTg2NTgsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.cLqz8rkfd_qq2BgHU0qiuUpGeL7k3jvrgnKPNyLXnxk';

// Provide a no-op WebSocket constructor during SSR/Node prerender builds
// where native WebSocket isn't available. Realtime isn't used in this app.
const NoopWebSocket: any = typeof globalThis.WebSocket !== 'undefined'
  ? globalThis.WebSocket
  : class { constructor() {} close() {} send() {} addEventListener() {} removeEventListener() {} };

const supabase = createClient(supabaseUrl, supabaseKey, {
  realtime: { transport: NoopWebSocket },
});

export { supabase };
