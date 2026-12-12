import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Ocurrió un error inesperado.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bridalWhite flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-tiffanyStone rounded-2xl p-6 text-center shadow-sm space-y-4">
            <h1 className="text-xl font-bold text-spaceAngel">
              Algo salió mal al conectar con el portal
            </h1>
            <p className="text-sm text-breonneBlue leading-relaxed">
              Ocurrió un inconveniente temporal de conexión o permisos. Puedes recargar la página
              para intentarlo de nuevo.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-breonneBlue hover:bg-spaceAngel text-white text-sm font-semibold cursor-pointer"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
