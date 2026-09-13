import React from 'react';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error('Unhandled application error', error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#070709] text-slate-100 grid place-items-center p-6" dir="rtl" role="alert">
          <section className="max-w-md rounded-3xl border border-slate-700 bg-slate-900/70 p-8 text-center shadow-2xl">
            <p className="text-xs tracking-[0.2em] text-purple-300">AFTER</p>
            <h1 className="mt-3 text-xl font-semibold">تعذر تحميل هذه التجربة</h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">يمكنك المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية. لم يتم حذف بياناتك.</p>
            <div className="mt-6 flex justify-center gap-3">
              <button className="rounded-full bg-purple-600 px-4 py-2 text-sm text-white" onClick={() => this.setState({ hasError: false })}>حاول مرة أخرى</button>
              <a className="rounded-full border border-slate-600 px-4 py-2 text-sm" href="/">العودة</a>
            </div>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

export default AppErrorBoundary;
