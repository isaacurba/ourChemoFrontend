import { useCallback, useState } from 'react'
import { useToast } from '../context/ToastContext'

export function useCopyToClipboard() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const toast = useToast()

  const copy = useCallback(
    async (text: string, label = 'ID', key = text) => {
      try {
        await navigator.clipboard.writeText(text)
        setCopiedKey(key)
        toast.info(`${label} copied`, text)
        window.setTimeout(() => {
          setCopiedKey((current) => (current === key ? null : current))
        }, 2000)
      } catch {
        toast.error('Copy failed', 'Clipboard access was denied by the browser.')
      }
    },
    [toast],
  )

  return { copy, copiedKey }
}
