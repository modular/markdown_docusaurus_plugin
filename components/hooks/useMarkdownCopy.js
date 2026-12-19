import { useState, useCallback } from 'react';
import { getMarkdownUrl } from '../../lib/markdown-path';

/**
 * Custom hook for markdown copy functionality
 * Provides shared logic for fetching and copying markdown content
 *
 * @param {string} docsPath - The base path for docs (e.g., '/docs/' or '/')
 * @param {boolean} supportDirectoryIndex - When true, trailing-slash URLs
 *   fetch intro.md (e.g., /foo/ -> /foo/intro.md). When false, the trailing
 *   slash is stripped (e.g., /foo/ -> /foo.md).
 * @param {Object} [options]
 * @param {(event: {success: boolean, error?: Error}) => void} [options.onCopy] -
 *   Called when a copy attempt finishes. Pass a stable function (it is a
 *   dependency of `copyMarkdown`).
 * @returns {Object} Hook state and actions
 */
export default function useMarkdownCopy(
  docsPath = '/docs/',
  supportDirectoryIndex = false,
  { onCopy } = {}
) {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get current pathname from window.location
  const currentPath = typeof window !== 'undefined'
    ? window.location.pathname
    : '';

  // Check if current page is a docs page
  const isDocsPage = currentPath.startsWith(docsPath);

  // Construct the .md URL from the current path
  const markdownUrl = getMarkdownUrl(currentPath, { supportDirectoryIndex });

  /**
   * Copy markdown content to clipboard
   * Fetches the markdown file and copies its content
   */
  const copyMarkdown = useCallback(async () => {
    if (loading || copied || error) return;

    setLoading(true);
    setError(null);

    try {
      // Track fetch errors separately so we can surface them even when
      // Safari wraps the rejection in a generic NotAllowedError.
      let fetchError = null;
      // Use ClipboardItem with a content promise so the clipboard.write()
      // call happens synchronously within the user gesture. Safari denies
      // clipboard access if an async gap (like await fetch) comes first.
      const clipboardItem = new ClipboardItem({
        'text/plain': fetch(markdownUrl, { credentials: 'include' })
          .then(response => {
            if (!response.ok) {
              fetchError = new Error(`Failed to fetch markdown: ${response.status}`);
              throw fetchError;
            }
            return response.text().then(t => new Blob([t], { type: 'text/plain' }));
          })
      });
      try {
        await navigator.clipboard.write([clipboardItem]);
      } catch (err) {
        throw fetchError || err;
      }

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      try {
        onCopy?.({ success: true });
      } catch (callbackError) {
        console.error('Failed to report markdown copy:', callbackError);
      }
    } catch (err) {
      setError(err);
      console.error('Failed to copy markdown:', err);
      setTimeout(() => setError(null), 4000);
      try {
        onCopy?.({ success: false, error: err });
      } catch (callbackError) {
        console.error('Failed to report markdown copy:', callbackError);
      }
    } finally {
      setLoading(false);
    }
  }, [markdownUrl, loading, copied, error, onCopy]);

  /**
   * Open markdown file in a new tab
   */
  const openMarkdown = useCallback(() => {
    window.open(markdownUrl, '_blank');
  }, [markdownUrl]);

  return {
    // State
    copied,
    loading,
    error,
    isDocsPage,
    markdownUrl,
    // Actions
    copyMarkdown,
    openMarkdown,
  };
}
