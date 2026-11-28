import { useEffect, useState } from 'react'

export type Route =
  | { name: 'log' }
  | { name: 'new' }
  | { name: 'dose'; id: string; from?: 'compare' }
  | { name: 'compare' }

export function parseHash(hash: string): Route {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  const queryIndex = raw.indexOf('?')
  const pathRaw = queryIndex === -1 ? raw : raw.slice(0, queryIndex)
  const queryRaw = queryIndex === -1 ? '' : raw.slice(queryIndex + 1)
  let path = pathRaw
  try {
    path = decodeURIComponent(pathRaw)
  } catch {
    path = pathRaw
  }
  if (path === '' || path === '/' || path === '/log') return { name: 'log' }
  if (path === '/new') return { name: 'new' }
  if (path === '/compare') return { name: 'compare' }
  const match = /^\/dose\/([^/]+)$/.exec(path)
  if (match?.[1]) {
    const from = new URLSearchParams(queryRaw).get('from') === 'compare' ? 'compare' : undefined
    return from ? { name: 'dose', id: match[1], from } : { name: 'dose', id: match[1] }
  }
  return { name: 'log' }
}

export function doseHref(id: string, from?: 'compare'): string {
  const base = `#/dose/${encodeURIComponent(id)}`
  return from === 'compare' ? `${base}?from=compare` : base
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export function routeKey(route: Route): string {
  if (route.name === 'dose') return `dose:${route.id}:${route.from ?? ''}`
  return route.name
}
