import type { ComponentType } from 'react'
import Problem from './Problem'
import Example from './Example'
import TangentLine from '../sims/calc/TangentLine'
import RiemannSum from '../sims/calc/RiemannSum'
import LimitZoom from '../sims/calc/LimitZoom'
import MatrixTransform from '../sims/linalg/MatrixTransform'

export const mdxComponents: Record<string, ComponentType<any>> = { Problem, Example, TangentLine, RiemannSum, LimitZoom, MatrixTransform }
