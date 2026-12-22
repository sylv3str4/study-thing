import { existsSync, readFileSync } from 'node:fs'
import { foldText, searchTerms, TERMS, terms } from './dictionary'

const rows = Object.entries(TERMS).flatMap(([lesson, list]) => list.map(([en, vi, note]) => ({ lesson, en, vi, note })))

test('every term is listed under a lesson that exists', () => {
  expect(Object.keys(TERMS).filter((k) => !existsSync(`content/${k}.mdx`))).toEqual([])
  expect(terms).toHaveLength(rows.length)
})

test('every term is really used in its lesson', () => {
  const plain = (s: string) => foldText(s.replace(/\*/g, ''))
  const missing = rows.filter(({ lesson, en }) => {
    // plurals count, and a list of kinds may leave out the noun: "**Diagonal:** ..." under special matrices
    const phrase = plain(en)
      .replace(/ (matrix|function|discontinuity)$/, '')
      .split(' ')
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/y$/, '(y|ies)').replace(/ix$/, '(ix|ices)') + '(s|es)?')
      .join(' ')
    return !new RegExp(`(?<!\\p{L})${phrase}(?!\\p{L})`, 'u').test(plain(readFileSync(`content/${lesson}.mdx`, 'utf8')))
  })
  expect(missing.map((m) => `${m.lesson}: ${m.en}`)).toEqual([])
})

test('a term appears once per course, and both fields are filled in and tidy', () => {
  const keys = rows.map((r) => `${r.lesson.split('/')[0]}:${foldText(r.en)}`)
  expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([])
  // Vietnamese must be stored precomposed (NFC), or the same word compares and renders differently
  expect(rows.filter((r) => !r.en || !r.vi || r.vi !== r.vi.normalize('NFC').trim())).toEqual([])
})

test('an English word used for two different things in the two courses says so', () => {
  const shared = rows.filter((r) => rows.some((o) => o !== r && foldText(o.en) === foldText(r.en)))
  expect(shared.map((r) => r.en)).toContain('range')
  expect(shared.filter((r) => !r.note)).toEqual([])
})

test('search works from either language, with or without Vietnamese accents', () => {
  const first = (q: string, course?: string) => searchTerms(terms, q, course)[0]?.en
  expect(first('eigenval')).toBe('eigenvalue')
  expect(first('định thức')).toBe('determinant')
  expect(first('dinh thuc')).toBe('determinant')
  expect(first('  DAO HAM RIENG ')).toBe('partial derivative')
  expect(first('gram-schmidt')).toBe('Gram–Schmidt')
  expect(first("l'hopital")).toBe("L'Hôpital's rule")
  expect(searchTerms(terms, 'zzz')).toEqual([])
})

test('a term that starts with the query comes before one that only contains it', () => {
  const hits = searchTerms(terms, 'rank').map((t) => t.en)
  expect(hits[0]).toBe('rank')
  expect(hits).toContain('low-rank approximation')
})

test('the course filter keeps the two meanings of "range" apart', () => {
  expect(searchTerms(terms, 'range', 'calc1')[0].vi).toBe('tập giá trị')
  expect(searchTerms(terms, 'range', 'linalg')[0].vi).toBe('không gian ảnh')
})
