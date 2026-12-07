import { Component, type ErrorInfo, type ReactNode } from "react";

type AppErrorBoundaryProps = { children: ReactNode };
type AppErrorBoundaryState = { hasError: boolean };

/** Keeps an unexpected render error from leaving the entire app as a blank screen. */
export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("StudyCore caught an unexpected application error.", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return <main role="alert" style={{ maxWidth: 560, margin: "12vh auto", padding: 24, color: "#263247", fontFamily: "system-ui, sans-serif", lineHeight: 1.7 }}>
        <h1 style={{ fontSize: 22 }}>页面暂时无法显示</h1>
        <p>StudyCore 遇到了未预期的问题。你的本机学习记录不会因为此提示而被主动清除。</p>
        <button type="button" onClick={() => window.location.reload()} style={{ minHeight: 44, padding: "0 18px", border: 0, borderRadius: 10, background: "#285bd1", color: "#fff", fontWeight: 700 }}>重新加载</button>
      </main>;
    }
    return this.props.children;
  }
}
