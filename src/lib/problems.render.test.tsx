import { render } from '@testing-library/react'
import { MDXProvider } from '@mdx-js/react'
import { getLesson } from './content'
import { mdxComponents } from '../components/mdxComponents'

test('a lesson problems chunk renders all its problems and none of its prose', async () => {
  const l = getLesson('calc1', '10-midterm-review')!
  const { default: Body } = await l.loadProblems()
  const seen: string[] = []
  const Spy = (p: { id: string }) => (seen.push(p.id), null)
  render(
    <MDXProvider components={{ ...mdxComponents, Problem: Spy }}>
      <Body />
    </MDXProvider>,
  )
  expect(seen).toEqual(l.problemIds)
  expect(document.body.textContent).not.toContain('What to know')
})
