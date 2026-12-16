import { Fragment } from 'react'
import Tex from './Tex'

/** Plain text with inline $…$ math, as written in lessons. */
export default function MathText({ text }: { text: string }) {
  return (
    <>
      {text.split('$').map((part, i) => (i % 2 ? <Tex key={i} tex={part} /> : <Fragment key={i}>{part}</Fragment>))}
    </>
  )
}
