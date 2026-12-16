import { Component, type ReactNode } from 'react'

/** Catches a lesson whose code fails to download (offline, or an old tab after a redeploy renamed the files). */
export default class LoadError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="load-error">
        <p>Couldn't load this lesson. Check your connection, or the site may have just been updated.</p>
        <button onClick={() => location.reload()}>Reload</button>
      </div>
    )
  }
}
