import { useActionState, useState } from 'react'
import { changeCollection } from '@/features/library/collections'

export type PickerList = { id: string; name: string; included: boolean }

export function useCollectionPicker(lists: PickerList[], onSuccess: () => void) {
  const [selected, setSelected] = useState('')
  const [error, submit, pending] = useActionState(async (_: boolean, form: FormData) => {
    const result = await changeCollection('', form)
    if (result === 'done') onSuccess()
    return result !== 'done'
  }, false)

  function reset() {
    setSelected(lists.find(list => !list.included)?.id ?? '')
  }

  return { selected, setSelected, reset, error, submit, pending }
}
