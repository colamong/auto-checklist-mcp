'use client'

import { useEffect, useState } from 'react'
import type { AppLocale } from './i18n'

type ThemeMode = 'system' | 'light' | 'dark'
type ResolvedTheme = 'light' | 'dark'
type AccentMode = 'amber' | 'blue' | 'mint'
type FontScale = 'sm' | 'md' | 'lg'

type Labels = {
  theme: string
  settings: string
  resetPreferences: string
  accent: string
  fontSize: string
  language: string
  light: string
  dark: string
  system: string
  small: string
  medium: string
  large: string
  amber: string
  blue: string
  mint: string
}

const ONE_YEAR = 60 * 60 * 24 * 365

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${ONE_YEAR}; samesite=lax`
}

function clearCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0; samesite=lax`
}

function resolveTheme(theme: ThemeMode): ResolvedTheme {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  }

  return theme
}

function applyTheme(theme: ThemeMode) {
  const root = document.documentElement
  const resolvedTheme = theme === 'system' ? resolveTheme(theme) : theme

  if (theme === 'system') {
    root.removeAttribute('data-theme')
    root.style.colorScheme = resolvedTheme
    clearCookie('ui-theme')
    return resolvedTheme
  }

  root.dataset.theme = theme
  root.style.colorScheme = theme
  writeCookie('ui-theme', theme)
  return resolvedTheme
}

function applyAccent(accent: AccentMode) {
  const root = document.documentElement
  root.dataset.accent = accent
  writeCookie('ui-accent', accent)
}

function applyFontScale(fontScale: FontScale) {
  const root = document.documentElement
  root.dataset.fontScale = fontScale
  writeCookie('ui-font-scale', fontScale)
}

function SunIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  )
}

function GearIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M12 8.5A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 1 0 12 8.5z" />
      <path d="M19.4 15a1 1 0 0 0 .2 1.1l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1 1 0 0 0-1.1-.2 1 1 0 0 0-.6.9V20a2 2 0 0 1-4 0v-.2a1 1 0 0 0-.6-.9 1 1 0 0 0-1.1.2l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1a1 1 0 0 0 .2-1.1 1 1 0 0 0-.9-.6H4a2 2 0 0 1 0-4h.2a1 1 0 0 0 .9-.6 1 1 0 0 0-.2-1.1l-.1-.1a2 2 0 0 1 2.8-2.8l.1.1a1 1 0 0 0 1.1.2 1 1 0 0 0 .6-.9V4a2 2 0 0 1 4 0v.2a1 1 0 0 0 .6.9 1 1 0 0 0 1.1-.2l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a1 1 0 0 0-.2 1.1 1 1 0 0 0 .9.6H20a2 2 0 0 1 0 4h-.2a1 1 0 0 0-.9.6Z" />
    </svg>
  )
}

export function UiPreferences({
  initialTheme,
  initialAccent,
  initialFontScale,
  initialLocale,
  labels,
}: {
  initialTheme: ThemeMode
  initialAccent: AccentMode
  initialFontScale: FontScale
  initialLocale: AppLocale
  labels: Labels
}) {
  const [theme, setTheme] = useState<ThemeMode>(initialTheme)
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light')
  const [accent, setAccent] = useState<AccentMode>(initialAccent)
  const [fontScale, setFontScale] = useState<FontScale>(initialFontScale)
  const [locale, setLocale] = useState<AppLocale>(initialLocale)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const nextResolved = applyTheme(theme)
    setResolvedTheme(nextResolved)
    applyAccent(accent)
    applyFontScale(fontScale)

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (theme === 'system') {
        setResolvedTheme(mediaQuery.matches ? 'dark' : 'light')
        document.documentElement.style.colorScheme = mediaQuery.matches
          ? 'dark'
          : 'light'
      }
    }

    mediaQuery.addEventListener('change', onChange)
    return () => mediaQuery.removeEventListener('change', onChange)
  }, [accent, fontScale, theme])

  function toggleTheme() {
    const nextTheme: ThemeMode = resolvedTheme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    setResolvedTheme(applyTheme(nextTheme))
  }

  function resetPreferences() {
    setTheme('system')
    setAccent('amber')
    setFontScale('md')
    setLocale(initialLocale)
    setIsOpen(false)
    clearCookie('ui-theme')
    clearCookie('ui-language')
    clearCookie('ui-accent')
    clearCookie('ui-font-scale')
    document.documentElement.removeAttribute('data-theme')
    document.documentElement.dataset.accent = 'amber'
    document.documentElement.dataset.fontScale = 'md'
    window.location.reload()
  }

  return (
    <div className="preferences-bar">
      <button
        aria-label={labels.theme}
        className="icon-toggle"
        onClick={toggleTheme}
        title={`${labels.theme}: ${resolvedTheme === 'dark' ? labels.dark : labels.light}`}
        type="button"
      >
        {resolvedTheme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </button>

      <div className="preferences-menu">
        <button
          aria-expanded={isOpen}
          aria-label={labels.settings}
          className="icon-toggle"
          onClick={() => setIsOpen((value) => !value)}
          title={labels.settings}
          type="button"
        >
          <GearIcon />
        </button>

        {isOpen ? (
          <div className="preferences-popover">
            <label className="field">
              <span>{labels.theme}</span>
              <select
                onChange={(event) => {
                  const nextTheme = event.target.value as ThemeMode
                  setTheme(nextTheme)
                  setResolvedTheme(applyTheme(nextTheme))
                }}
                value={theme}
              >
                <option value="system">{labels.system}</option>
                <option value="light">{labels.light}</option>
                <option value="dark">{labels.dark}</option>
              </select>
            </label>

            <label className="field">
              <span>{labels.accent}</span>
              <select
                onChange={(event) => {
                  const nextAccent = event.target.value as AccentMode
                  setAccent(nextAccent)
                  applyAccent(nextAccent)
                }}
                value={accent}
              >
                <option value="amber">{labels.amber}</option>
                <option value="blue">{labels.blue}</option>
                <option value="mint">{labels.mint}</option>
              </select>
            </label>

            <label className="field">
              <span>{labels.fontSize}</span>
              <select
                onChange={(event) => {
                  const nextFontScale = event.target.value as FontScale
                  setFontScale(nextFontScale)
                  applyFontScale(nextFontScale)
                }}
                value={fontScale}
              >
                <option value="sm">{labels.small}</option>
                <option value="md">{labels.medium}</option>
                <option value="lg">{labels.large}</option>
              </select>
            </label>

            <label className="field">
              <span>{labels.language}</span>
              <select
                onChange={(event) => {
                  const nextLocale = event.target.value as AppLocale
                  setLocale(nextLocale)
                  writeCookie('ui-language', nextLocale)
                  window.location.reload()
                }}
                value={locale}
              >
                <option value="en">English</option>
                <option value="ko">한국어</option>
                <option value="ja">日本語</option>
                <option value="zh-CN">简体中文</option>
                <option value="de">Deutsch</option>
                <option value="fr">Français</option>
              </select>
            </label>

            <button
              className="reset-link preferences-reset"
              onClick={resetPreferences}
              type="button"
            >
              {labels.resetPreferences}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
