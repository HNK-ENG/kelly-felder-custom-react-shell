import { Component, type ErrorInfo, type ReactNode } from 'react'
import MfeError from './MfeError'
import type { MfeName } from './shellRoutes'

type MfeErrorBoundaryProps = {
  mfe: MfeName
  label: string
  resetKey: string
  onRetry: (error: unknown) => void
  children: ReactNode
}

type MfeErrorBoundaryState = {
  error: unknown
}

export default class MfeErrorBoundary extends Component<
  MfeErrorBoundaryProps,
  MfeErrorBoundaryState
> {
  state: MfeErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: unknown): MfeErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error(
      `[shell] The ${this.props.mfe} MFE failed.`,
      error,
      info.componentStack,
    )
  }

  componentDidUpdate(prevProps: MfeErrorBoundaryProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.props.onRetry(this.state.error)
    }
  }

  render() {
    const { error } = this.state
    if (error) {
      return (
        <MfeError
          label={this.props.label}
          error={error}
          onRetry={() => this.props.onRetry(error)}
        />
      )
    }
    return this.props.children
  }
}
