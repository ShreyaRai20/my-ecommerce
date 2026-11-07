export function isActivePath(pathname: string, href: string, exact = false) {
    return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
}