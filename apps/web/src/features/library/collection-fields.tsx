import { useTranslations } from 'next-intl'
import './collection-fields.scss'

export function CollectionFields({ name, description }: { name?: string; description?: string }) {
  const t = useTranslations('collections')
  return <div className="collection-fields">
    <input name="name" required maxLength={80} pattern=".*\S.*" defaultValue={name}
      placeholder={t('name')} aria-label={t('name')} />
    <textarea name="description" rows={3} maxLength={600} defaultValue={description}
      placeholder={t('description')} aria-label={t('description')} />
  </div>
}
