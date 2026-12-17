import { describe, expect, it } from 'vitest'
import { checkAnswer, parseAnswer } from './checkAnswer'

describe('number', () => {
  it('accepts equal values and expressions', () => {
    expect(checkAnswer('4', '4', 'number').ok).toBe(true)
    expect(checkAnswer('1/2', '0.5', 'number').ok).toBe(true)
    expect(checkAnswer('pi/4', '0.7853981634', 'number').ok).toBe(true)
    expect(checkAnswer('sqrt(30)', 'sqrt(30)', 'number').ok).toBe(true)
  })
  it('rejects different values', () => {
    expect(checkAnswer('4.1', '4', 'number').ok).toBe(false)
  })
  it('compares near zero absolutely', () => {
    expect(checkAnswer('0', '0', 'number').ok).toBe(true)
    expect(checkAnswer('1e-12', '0', 'number').ok).toBe(true)
    expect(checkAnswer('0.01', '0', 'number').ok).toBe(false)
  })
})

describe('expr', () => {
  it('accepts implicit multiplication and reordering', () => {
    expect(checkAnswer('2x cos(x^2)', '2*x*cos(x^2)', 'expr').ok).toBe(true)
    expect(checkAnswer('2*cos(x^2)*x', '2*x*cos(x^2)', 'expr').ok).toBe(true)
  })
  it('rejects different expressions', () => {
    expect(checkAnswer('cos(x^2)', '2*x*cos(x^2)', 'expr').ok).toBe(false)
  })
  it('handles restricted domains and ln', () => {
    expect(checkAnswer('1/(2 sqrt(x))', '0.5*x^(-1/2)', 'expr').ok).toBe(true)
    expect(checkAnswer('ln(x)', 'log(x)', 'expr').ok).toBe(true)
  })
  it('errors when too few points are comparable', () => {
    expect(checkAnswer('sqrt(-x)', 'sqrt(-x)', 'expr')).toMatchObject({ ok: false, error: expect.any(String) })
  })
  it('rejects unknown variables with an error', () => {
    expect(checkAnswer('y+1', 'x+1', 'expr')).toMatchObject({ ok: false, error: expect.any(String) })
  })
})

describe('vector and matrix', () => {
  it('compares entries', () => {
    expect(checkAnswer('[1, 2]', '[1,2]', 'vector').ok).toBe(true)
    expect(checkAnswer('[1,2;3,4]', '[1,2;3,4]', 'matrix').ok).toBe(true)
    expect(checkAnswer('[1,2;3,5]', '[1,2;3,4]', 'matrix').ok).toBe(false)
  })
  it('checks shape', () => {
    expect(checkAnswer('[1,2,3]', '[1,2]', 'vector').ok).toBe(false)
    expect(checkAnswer('[1,2]', '[1;2]', 'vector').ok).toBe(true)
    expect(checkAnswer('[1,2,3,4]', '[1,2;3,4]', 'matrix').ok).toBe(false)
  })
  it('allows fractions and sqrt in entries', () => {
    expect(checkAnswer('[1/3, -1/3]', '[0.333333333333, -0.333333333333]', 'vector').ok).toBe(true)
    expect(checkAnswer('[5/sqrt(2), -1/sqrt(2)]', '[3.5355339059, -0.7071067812]', 'vector').ok).toBe(true)
    expect(checkAnswer('[0.6,-0.8;0.8,0.6]', '[3/5,-4/5;4/5,3/5]', 'matrix').ok).toBe(true)
  })
})

describe('malformed input never throws', () => {
  it.each(['', '2*(x', '[1,2;3]', 'abc'])('%s', (bad) => {
    expect(checkAnswer(bad, '[1,2;3,4]', 'matrix')).toMatchObject({ ok: false, error: expect.any(String) })
  })
  it('bad expr input', () => {
    expect(checkAnswer('2*(x', 'x', 'expr').error).toBeTruthy()
  })
})

describe('parseAnswer (for authoring checks)', () => {
  it('reports whether an author answer parses as its type', () => {
    expect(parseAnswer('[1,2;3,4]', 'matrix').ok).toBe(true)
    expect(parseAnswer('[1,2;3]', 'matrix').ok).toBe(false)
    expect(parseAnswer('2*x', 'number').ok).toBe(false)
    expect(parseAnswer('2*x', 'expr').ok).toBe(true)
    expect(parseAnswer('[1,2]', 'number').ok).toBe(false)
  })
})

describe('wrong answer shape gets a plain-language hint', () => {
  it('number typed where a vector is expected', () => {
    expect(checkAnswer('4', '[1,2]', 'vector').error).toBe('Expected a vector like [1,2]')
  })
  it('number typed where a matrix is expected', () => {
    expect(checkAnswer('4', '[1,2;3,4]', 'matrix').error).toBe('Expected a matrix like [1,2;3,4]')
  })
  it('vector typed where a number is expected', () => {
    expect(checkAnswer('[1,2]', '3', 'number').error).toBe('Expected a single real number')
  })
})

describe('typed decimals', () => {
  it('accepts a decimal rounded to the digits typed (3+ significant figures)', () => {
    expect(checkAnswer('[0.263, 0.238]', '[5/19, 5/21]', 'vector').ok).toBe(true)
    expect(checkAnswer('0.333', '1/3', 'number').ok).toBe(true)
    expect(checkAnswer('0.3333x', 'x/3', 'expr').ok).toBe(true)
  })
  it('still rejects decimals that are wrong or too rough', () => {
    expect(checkAnswer('0.27', '5/19', 'number').ok).toBe(false) // 2 sig figs: too rough
    expect(checkAnswer('0.271', '5/19', 'number').ok).toBe(false) // 3 sig figs, wrong
    expect(checkAnswer('[0.263, 0.248]', '[5/19, 5/21]', 'vector').ok).toBe(false)
  })
})

describe('leading name =', () => {
  it('ignores "y =" or "f(x) =" before the answer', () => {
    expect(checkAnswer('y = x/4 + 1/4', '(x+1)/4', 'expr').ok).toBe(true)
    expect(checkAnswer('f(x) = 2x', '2*x', 'expr').ok).toBe(true)
    expect(checkAnswer('v = [1, 2]', '[1,2]', 'vector').ok).toBe(true)
  })
})

describe('typed decimal precision is relative', () => {
  it('rejects a small decimal off in its third figure', () => {
    expect(checkAnswer('0.265', '5/19', 'number').ok).toBe(false) // 5/19 = 0.26316
    expect(checkAnswer('0.104', '0.1005', 'number').ok).toBe(false)
    expect(checkAnswer('0.101', '0.1005', 'number').ok).toBe(true) // rounding up at 3 figures
  })
})

describe('plain-language errors', () => {
  const err = (input: string, answer: string, type: 'number' | 'expr' | 'vector' | 'matrix') => checkAnswer(input, answer, type).error
  it('explains unclosed and stray brackets', () => {
    expect(err('(1+2', '3', 'number')).toBe("A bracket isn't closed. Check your ( ) and [ ].")
    expect(err('[1,2', '[1,2]', 'vector')).toBe("A bracket isn't closed. Check your ( ) and [ ].")
    expect(err('1)', '1', 'number')).toBe('There is an extra closing bracket.')
  })
  it('explains a list without brackets', () => {
    expect(err('5/19, 5/21', '[5/19,5/21]', 'vector')).toBe('To give several values, put them in brackets: [a, b].')
  })
  it('explains an unfinished expression', () => {
    expect(err('1+', '1', 'number')).toBe('The answer looks unfinished. Something is missing at the end.')
    expect(err('2 +* 3', '5', 'number')).toBe('Two operators in a row. Something is missing between them.')
  })
  it('explains wrong sizes and ragged rows', () => {
    expect(err('[1]', '[1,2]', 'vector')).toBe('This needs 2 entries; you gave 1.')
    expect(err('[1,2;3,4;5,6]', '[1,2;3,4]', 'matrix')).toBe('This needs a 2×2 matrix; you gave 3×2.')
    expect(err('[1,2;3]', '[1,2;3,4]', 'matrix')).toBe('Every row needs the same number of entries.')
  })
  it('explains unknown names in a number answer', () => {
    expect(err('y+1', '2', 'number')).toBe("Unknown name y. Use numbers and functions like sqrt(), pi, e.")
  })
  it('never shows the parser position', () => {
    expect(err('1 2 3', '1', 'number')).not.toMatch(/char/)
  })
})
