import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('UI ErrorBoundary captured an error', { error, errorInfo });
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return <p className="p-6 text-red-500">Something went wrong. Refresh the page.</p>;
    }

    return this.props.children;
  }
}
