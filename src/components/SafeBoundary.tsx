import React from 'react';

/**
 * Keeps one part of the page from taking the whole page down.
 * The little 3D helper needs WebGL, which a phone can refuse
 * at any moment (low memory, too many tabs, a GPU hiccup). Without a boundary, that one error
 * unmounts the whole app and leaves a black screen. With it, only that piece is left out.
 */
interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  name?: string;
}

export default class SafeBoundary extends React.Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn(`[${this.props.name || 'section'}] left out:`, error);
  }

  render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children;
  }
}
