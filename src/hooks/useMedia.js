import { useSyncExternalStore } from 'react'

export function useMedia(query) {
  return useSyncExternalStore(
    (notify) => {
      const list = matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => matchMedia(query).matches,
    () => false,
  )
}

export const useReduced = () => useMedia('(prefers-reduced-motion: reduce)')
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)')

// Pin panjang hanya di layar lebar, cukup tinggi, dan tanpa reduced motion.
export const usePinned = () => {
  const roomy = useMedia('(min-width: 1024px) and (min-height: 640px)')
  const reduced = useReduced()
  return roomy && !reduced
}
