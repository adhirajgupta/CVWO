import { Box, type BoxProps } from '@mui/material'
import { motion, useReducedMotion, type Variants } from 'framer-motion'

export const fadeInUpVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
}

export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

type MotionBoxProps = BoxProps & {
  initial?: any
  animate?: any
  exit?: any
  transition?: any
}

export const MotionBox = ({ transition, ...rest }: MotionBoxProps) => {
  const prefersReduced = useReducedMotion()
  const mergedTransition = prefersReduced ? { duration: 0 } : transition
  return <Box component={motion.div} transition={mergedTransition} {...rest} />
}
