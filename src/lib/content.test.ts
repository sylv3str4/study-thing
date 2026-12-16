import { describe, expect, it } from 'vitest'
import { connectionCount, extractConnections, extractProblemIds, linksFor, parseLessonPath } from './content'

describe('content', () => {
  it('parses lesson paths', () => {
    expect(parseLessonPath('/content/calc1/01-limits.mdx')).toEqual({ course: 'calc1', slug: '01-limits' })
  })
  it('extracts problem ids in order', () => {
    expect(extractProblemIds('<Problem id="a-1" answer="4">x</Problem>\n<Problem answer="2" id="a-2">')).toEqual(['a-1', 'a-2'])
    expect(extractProblemIds('no problems')).toEqual([])
  })
})

describe('connections', () => {
  it('extracts connection targets in order, deduplicated', () => {
    const raw = '<Connection to="linalg/03-linear-functions">a</Connection>\n<Connection\n  to="calc1/06-derivative-rules">b</Connection><Connection to="linalg/03-linear-functions" />'
    expect(extractConnections(raw)).toEqual(['linalg/03-linear-functions', 'calc1/06-derivative-rules'])
  })
  it('builds outgoing and incoming links', () => {
    const a = { course: 'calc1', slug: 'a', connections: ['linalg/b'] }
    const b = { course: 'linalg', slug: 'b', connections: [] as string[] }
    const c = { course: 'linalg', slug: 'c', connections: ['calc1/a'] }
    const all = [a, b, c] as never[]
    expect(linksFor(a as never, all)).toEqual({ outgoing: [b], incoming: [c] })
    expect(linksFor(b as never, all)).toEqual({ outgoing: [], incoming: [a] })
  })
})

describe('connectionCount', () => {
  it('counts distinct linked lessons in both directions', () => {
    const a = { course: 'calc1', slug: 'a', connections: ['linalg/b'] }
    const b = { course: 'linalg', slug: 'b', connections: ['calc1/a'] }
    const c = { course: 'linalg', slug: 'c', connections: ['calc1/a'] }
    expect(connectionCount(a as never, [a, b, c] as never[])).toBe(2)
    expect(connectionCount(c as never, [a, b, c] as never[])).toBe(1)
  })
})
