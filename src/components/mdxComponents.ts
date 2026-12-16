import type { ComponentType } from 'react'
import Problem from './Problem'
import Example from './Example'

export const mdxComponents: Record<string, ComponentType<any>> = { Problem, Example }
