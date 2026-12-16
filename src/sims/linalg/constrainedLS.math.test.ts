import { constrainedLS } from './constrainedLS.math'

test('projection onto x1 + x2 = 2', () => expect(constrainedLS([1, 1], 2, [1, 3])).toEqual({ x: [0, 2], z: 2 }))
test('projection onto x1 = 0', () => expect(constrainedLS([1, 0], 0, [1, 3])).toEqual({ x: [0, 3], z: 2 }))
test('c = 0 is reported', () => expect(constrainedLS([0, 0], 1, [1, 3])).toEqual({ error: expect.any(String) }))
