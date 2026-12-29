import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils/utils'
import { Input } from '@/components/base/ui/input'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/base/ui/field'

type LogoFileInputProps = {
  id: string
  label: string
  description?: string
  file: File | undefined
  onFileChange: (file: File | undefined) => void
  /** Shown until a file is chosen. Must exist, as the CDN remembers missing files. */
  currentUrl?: string
  /** The themes that the logo will be used in. */
  themes: Array<'light' | 'dark'>
  errors: Array<{ message?: string } | undefined>
}

const LogoFileInput = ({
  id,
  label,
  description,
  file,
  onFileChange,
  currentUrl,
  themes,
  errors,
}: LogoFileInputProps) => {
  const [fileUrl, setFileUrl] = useState<string>()

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setFileUrl(url)
    return () => {
      URL.revokeObjectURL(url)
      setFileUrl(undefined)
    }
  }, [file])

  const previewUrl = fileUrl ?? currentUrl
  const isInvalid = errors.length > 0

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        type="file"
        accept="image/png"
        aria-invalid={isInvalid}
        onChange={(event) => onFileChange(event.target.files?.[0])}
      />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      {isInvalid ? <FieldError errors={errors} /> : null}
      {previewUrl ? (
        <div className="flex flex-row gap-2">
          {themes.map((theme) => (
            <div
              key={theme}
              className={cn(
                'w-fit border p-4',
                theme === 'dark' ? 'dark bg-background' : 'bg-white',
              )}
            >
              <img src={previewUrl} alt={label} className="size-32 object-scale-down" />
            </div>
          ))}
        </div>
      ) : null}
    </Field>
  )
}

export default LogoFileInput
