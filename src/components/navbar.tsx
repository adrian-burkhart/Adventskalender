"use client"

import { memo } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const LINKS: { text: string; short?: string; href: string }[] = [
  { text: "Kalender", href: "/" },
  { text: "Rangliste", href: "/rangliste" },
  { text: "Austausch", href: "/austausch" },
  // "Meine Seite" fits in one row from 360px; narrower phones get the short name.
  { text: "Meine Seite", short: "Profil", href: "/profile" },
]

/**
 * The menu: four links, always visible and always in one row. On phones it
 * takes its own row under the points; on wider screens it sits next to them.
 */
const Navbar = memo(() => {
  const pathname = usePathname()
  return (
    <nav className="order-last basis-full sm:order-0 sm:basis-auto">
      <ul className="flex items-center justify-center sm:justify-end sm:gap-1">
        {LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className="block rounded-full px-1 py-1.5 text-base whitespace-nowrap text-candle/85 hover:text-candle focus-visible:ring-4 focus-visible:ring-gold/60 focus-visible:outline-hidden aria-[current=page]:text-candle aria-[current=page]:underline aria-[current=page]:decoration-gold aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8 sm:px-3"
            >
              {link.short ? (
                <>
                  <span className="max-[359px]:hidden">{link.text}</span>
                  <span className="hidden max-[359px]:inline">
                    {link.short}
                  </span>
                </>
              ) : (
                link.text
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
})

export default Navbar
