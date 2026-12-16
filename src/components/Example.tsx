import type { ReactNode } from 'react'

export default function Example({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <details className="example">
      <summary>Example: {title}</summary>
      <div>{children}</div>
    </details>
  )
}
