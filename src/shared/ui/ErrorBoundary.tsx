import { Component, type ErrorInfo, type ReactNode } from "react";
import { Alert } from "./Alert.tsx";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * 그리다 난 오류를 잡아 화면 전체가 하얗게 되지 않게 합니다.
 * React는 이 일을 클래스 컴포넌트로만 할 수 있어 여기 하나만 클래스입니다.
 * 주소가 바뀌면 다시 그리도록 레이아웃에서 key={pathname}을 줍니다.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return this.props.fallback ?? <Alert>화면을 그리다 문제가 생겼습니다. 새로고침해 주세요.</Alert>;
    }
    return this.props.children;
  }
}
