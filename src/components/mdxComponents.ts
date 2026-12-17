import type { ComponentType } from 'react'
import Problem, { Solution } from './Problem'
import { resettable } from '../sims/Slider'
import Example from './Example'
import Connection from './Connection'
import TangentLine from '../sims/calc/TangentLine'
import RiemannSum from '../sims/calc/RiemannSum'
import LimitZoom from '../sims/calc/LimitZoom'
import FunctionPlayground from '../sims/calc/FunctionPlayground'
import CriticalPoints from '../sims/calc/CriticalPoints'
import NewtonMethod from '../sims/calc/NewtonMethod'
import Accumulation from '../sims/calc/Accumulation'
import AreaBetween from '../sims/calc/AreaBetween'
import SlopeField from '../sims/calc/SlopeField'
import PartialSums from '../sims/calc/PartialSums'
import TaylorPoly from '../sims/calc/TaylorPoly'
import MatrixTransform from '../sims/linalg/MatrixTransform'
import VectorPlayground from '../sims/linalg/VectorPlayground'
import NormBall from '../sims/linalg/NormBall'
import HyperplaneGradient from '../sims/linalg/HyperplaneGradient'
import SpanBasis from '../sims/linalg/SpanBasis'
import GramSchmidt from '../sims/linalg/GramSchmidt'
import LinearSystem2D from '../sims/linalg/LinearSystem2D'
import LeastSquaresFit from '../sims/linalg/LeastSquaresFit'
import LSClassifier from '../sims/linalg/LSClassifier'
import TradeoffCurve from '../sims/linalg/TradeoffCurve'
import ConstrainedLS from '../sims/linalg/ConstrainedLS'
import PCACloud from '../sims/linalg/PCACloud'
import LowRankImage from '../sims/linalg/LowRankImage'
import Dynamics from '../sims/linalg/Dynamics'

const sims: Record<string, ComponentType<any>> = {
  TangentLine, RiemannSum, LimitZoom, FunctionPlayground, CriticalPoints, NewtonMethod, Accumulation, AreaBetween, SlopeField, PartialSums, TaylorPoly, MatrixTransform,
  VectorPlayground, NormBall, HyperplaneGradient, SpanBasis, GramSchmidt, LinearSystem2D, LeastSquaresFit, LSClassifier, TradeoffCurve, ConstrainedLS, PCACloud, LowRankImage, Dynamics,
}

export const mdxComponents: Record<string, ComponentType<any>> = {
  Problem, Solution, Example, Connection,
  ...Object.fromEntries(Object.entries(sims).map(([name, Sim]) => [name, resettable(Sim)])),
}
