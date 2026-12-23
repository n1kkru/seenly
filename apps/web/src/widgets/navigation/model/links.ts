const items = [
  { href: '/', key: 'home' as const },
  { href: '/search', key: 'search' as const },
  { href: '/library', key: 'library' as const },
  { href: '/me', key: 'profile' as const },
]

export function navigationLinks(pathname: string, signedIn: boolean) {
  return items.map(({ href: path, key }) => {
    const guest = key === 'profile' && !signedIn
    const href = guest ? '/login' : path
    const active = pathname === href || (href !== '/' && pathname.startsWith(href + '/'))
    return { key, href, active, label: guest ? 'login' as const : key }
  })
}
