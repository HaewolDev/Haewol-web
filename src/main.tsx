import React, { Component, type ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import '@fontsource-variable/noto-sans-kr';
import '@fontsource-variable/manrope';
import './styles.css';
import './motion.css';
import App from './App';
import { ContentProvider } from './lib/store';
import { MotionProvider } from './motion';

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <main className="fatal-error"><h1>잠시 물결이 흔들렸어요.</h1><p>페이지를 새로고침해 다시 연결해 주세요.</p><button className="button button-primary" onClick={() => window.location.reload()}>새로고침</button></main>;
    return this.props.children;
  }
}

const router = createBrowserRouter([{ path: '*', element: <App/> }]);
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><ErrorBoundary><MotionProvider><ContentProvider><RouterProvider router={router}/></ContentProvider></MotionProvider></ErrorBoundary></React.StrictMode>,
);
