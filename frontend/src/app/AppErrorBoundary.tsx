import { Component, type ReactNode } from 'react';

export class AppErrorBoundary extends Component<
  {
    children: ReactNode;
  },
  {
    failed: boolean;
  }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <main className="fatal-error">
          <h1>Что-то пошло не так</h1>
          <p>Попробуй обновить страницу. Сохранённый план останется на сервере.</p>
          <button className="button button-primary" onClick={() => window.location.reload()}>
            Обновить страницу
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
