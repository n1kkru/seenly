import { useActionState, useState } from 'react'
import { changeCollection } from '@/features/library/collections'

export function useCollectionForm() {
  const [open, setOpen] = useState(false)
  const [result, submit, pending] = useActionState(async (previous: string, form: FormData) => {
    const result = await changeCollection(previous, form)
    if (result === 'done') setOpen(false)
    return result
  }, '')
  return { open, setOpen, result, submit, pending }
}
