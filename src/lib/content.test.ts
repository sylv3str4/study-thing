import { describe, expect, it } from 'vitest'
import { extractProblemIds, parseLessonPath } from './content'

describe('content', () => {
  it('parses lesson paths', () => {
    expect(parseLessonPath('/content/calc1/01-limits.mdx')).toEqual({ course: 'calc1', slug: '01-limits' })
  })
  it('extracts problem ids in order', () => {
    expect(extractProblemIds('<Problem id="a-1" answer="4">x</Problem>\n<Problem answer="2" id="a-2">')).toEqual(['a-1', 'a-2'])
    expect(extractProblemIds('no problems')).toEqual([])
  })
})
