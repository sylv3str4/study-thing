import { describe, expect, it } from 'vitest'
import { allLessons, connectionCount, extractConnectionNotes, extractConnections, extractProblemIds, extractProblems, linksFor, parseFrontmatter, parseLessonPath } from './content'

describe('content', () => {
  it('parses lesson paths', () => {
    expect(parseLessonPath('/content/calc1/01-limits.mdx')).toEqual({ course: 'calc1', slug: '01-limits' })
  })
  it('extractProblems reads id, type and answer, defaulting like <Problem>', () => {
    expect(extractProblems('<Problem id="a-1" type="number" answer="4">x</Problem>\n<Problem answer="x^2" id="a-2">y</Problem>\n<Problem id="a-3" type="self">z</Problem>'))
      .toEqual([{ id: 'a-1', type: 'number', answer: '4' }, { id: 'a-2', type: 'expr', answer: 'x^2' }, { id: 'a-3', type: 'self', answer: '' }])
  })
  it('every lesson problem has metadata matching its id list', () => {
    for (const l of allLessons) expect(l.problems.map((p) => p.id)).toEqual(l.problemIds)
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

describe('parseFrontmatter', () => {
  it('reads plain and quoted scalars, and only the leading block', () => {
    const raw = '---\ntitle: "Review: least-squares"\norder: 19\nunit: Linear equations and least-squares\nweek: 10\n---\n\n# Body\n\nkey: not frontmatter\n'
    expect(parseFrontmatter(raw)).toEqual({ title: 'Review: least-squares', order: '19', unit: 'Linear equations and least-squares', week: '10' })
  })
  it('returns {} when there is no frontmatter', () => {
    expect(parseFrontmatter('# Just a heading\n')).toEqual({})
  })
})

describe('extractConnectionNotes', () => {
  it('maps each target to the opening sentences of its callout (at least 100 chars), keeping math intact', () => {
    const raw = 'x\n<Connection to="linalg/09-det">\nFTC 1 says $\\frac{d}{dx}$ undoes $\\int_a^x$, like $AA^{-1}=I$. The other order works only up to a constant.\n</Connection>\n<Connection to="linalg/13-ls">\nUse **least-squares** fits, e.g. $x. y$ here. More.\n</Connection>'
    expect(extractConnectionNotes(raw)).toEqual({
      'linalg/09-det': 'FTC 1 says $\\frac{d}{dx}$ undoes $\\int_a^x$, like $AA^{-1}=I$. The other order works only up to a constant.',
      'linalg/13-ls': 'Use least-squares fits, e.g. $x. y$ here. More.',
    })
  })
})
