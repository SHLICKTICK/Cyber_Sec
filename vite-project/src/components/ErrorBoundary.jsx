import { Component } from "react";
import { FaExclamationTriangle, FaHome, FaRedo } from "react-icons/fa";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: "",
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected error occurred.",
    };
  }

  componentDidUpdate(prevProps) {
    if (
      this.state.hasError &&
      this.props.resetKey !== undefined &&
      prevProps.resetKey !== this.props.resetKey
    ) {
      this.setState({ hasError: false, errorMessage: "" });
    }
  }

  componentDidCatch(error, errorInfo) {
    console.error("Page render error:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isChunkError =
      /loading chunk|dynamically imported module|importing a module script failed/i.test(
        this.state.errorMessage
      );

    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6 py-16 bg-gray-50">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-md border border-gray-200 p-8 text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
            <FaExclamationTriangle size={26} />
          </div>

          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight text-gray-900">
              {isChunkError ? "Page Update Needed" : "Unable to Load Page"}
            </h2>
            <p className="text-sm text-gray-600 mt-2 leading-relaxed">
              {isChunkError
                ? "A page asset failed to load. Reload the page or rebuild the frontend if running locally."
                : "Something went wrong while rendering this page."}
            </p>
          </div>

          {this.state.errorMessage && (
            <p className="w-full text-xs font-mono text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 break-words">
              {this.state.errorMessage}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-black text-white px-5 py-2.5 rounded-xl font-bold uppercase text-xs flex items-center gap-2 hover:bg-red-600 transition-colors cursor-pointer"
            >
              <FaRedo size={12} />
              Reload Page
            </button>
            <button
              type="button"
              onClick={this.handleRetry}
              className="border border-gray-300 text-gray-800 px-5 py-2.5 rounded-xl font-bold uppercase text-xs hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Try Again
            </button>
            <a
              href="/"
              className="border border-gray-300 text-gray-800 px-5 py-2.5 rounded-xl font-bold uppercase text-xs flex items-center gap-2 hover:bg-gray-100 transition-colors"
            >
              <FaHome size={12} />
              Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
