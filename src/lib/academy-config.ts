// Only release an explicitly publishable key or a legacy anonymous key.
export function academyConfig(env: unknown): Response {
  const runtime = (env ?? {}) as Record<string, string>
  const vars = (globalThis as {process?:{env?:Record<string,string>}}).process?.env || {}
  // Browser-facing values first: the server runtime URL may not be reachable from a browser.
  const url = import.meta.env.VITE_SUPABASE_URL || runtime.VITE_SUPABASE_URL || vars.VITE_SUPABASE_URL || runtime.SUPABASE_URL || vars.SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || runtime.VITE_SUPABASE_PUBLISHABLE_KEY || vars.VITE_SUPABASE_PUBLISHABLE_KEY || runtime.SUPABASE_PUBLISHABLE_KEY || vars.SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
  let usable = false
  try {
    usable = /^https:\/\/[a-z0-9-]+\.(supabase\.co|lovable\.cloud)\/?$/.test(url) && typeof key === 'string' &&
      (key.startsWith('sb_publishable_') || (key.startsWith('eyJ') && JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='anon'))
  } catch { usable = false }
  return Response.json(usable ? {url, key} : {ready:false}, {status:usable?200:503,headers:{'cache-control':'private, no-store'}})
}
