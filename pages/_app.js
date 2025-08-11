import '../styles/globals.css';

/**
 * Custom App component
 *
 * Next.js uses this component to initialize pages. It wraps every page in
 * your application, which makes it the perfect place to import global CSS
 * files and to set up context providers if needed in the future. At the
 * moment we simply forward all props to the page component.
 */
export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />;
}