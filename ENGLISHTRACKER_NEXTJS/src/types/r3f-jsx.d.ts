// @react-three/fiber 8 augments the global JSX namespace, which @types/react 19 no longer reads: add its elements to React's.
import type { ThreeElements } from '@react-three/fiber';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
