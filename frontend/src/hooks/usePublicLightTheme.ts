import { useEffect } from 'react'

export function usePublicLightTheme() {
  useEffect(() => {
    document.body.classList.remove('dark')
    document.body.classList.add('light')
  }, [])
}
