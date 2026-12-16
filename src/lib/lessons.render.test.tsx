import { render } from '@testing-library/react'
import { MDXProvider } from '@mdx-js/react'
import { MemoryRouter } from 'react-router-dom'
import { courses } from './content'
import { mdxComponents } from '../components/mdxComponents'

// Every lesson renders without throwing (catches unknown components, bad JSX, and braces-in-attributes bugs).
const lessons = courses.flatMap((c) => c.lessons)
for (const l of lessons)
  test(`${l.course}/${l.slug} renders`, async () => {
    const { default: Body } = await l.load()
    const { container, unmount } = render(
      <MemoryRouter>
      <MDXProvider components={mdxComponents}>
        <Body />
      </MDXProvider>
      </MemoryRouter>,
    )
    expect(container.textContent?.length).toBeGreaterThan(0)
    // KaTeX renders unparseable math in red (#cc0000) instead of throwing.
    const red = [...container.querySelectorAll<HTMLElement>('[style]')].filter((e) => ['rgb(204, 0, 0)', '#cc0000'].includes(e.style.color))
    expect(red.map((e) => e.textContent)).toEqual([])
    unmount()
  })
