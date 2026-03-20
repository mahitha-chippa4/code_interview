import { useRef, useEffect } from "react";
import Editor from "@monaco-editor/react";
import { LANGUAGES } from "../constants";

/**
 * CodeEditor Component
 * - Wraps Monaco Editor with light theme
 * - Receives value + onChange from parent (App.jsx manages state)
 * - Language-aware syntax highlighting
 * - Remote cursor rendering
 */
export default function CodeEditor({ code, onChange, language, remoteCursors = {}, onCursorChange, readOnly = false }) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef([]);

  // Find Monaco language id for the selected language
  const monacoLang = LANGUAGES.find((l) => l.id === language)?.monacoId || "javascript";

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    editor.onDidChangeCursorPosition((e) => {
      onCursorChange?.(e.position);
    });
  };

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;
    const monaco = monacoRef.current;

    const newDecorations = Object.values(remoteCursors).map((cursor) => {
      if (!cursor?.position) return null;
      return {
        range: new monaco.Range(
          cursor.position.lineNumber, 
          cursor.position.column, 
          cursor.position.lineNumber, 
          cursor.position.column
        ),
        options: {
          className: "remote-cursor-line",
          hoverMessage: { value: `**${cursor.username}**` },
          after: {
            content: "\u200B",
            inlineClassName: "remote-cursor-caret",
          }
        }
      };
    }).filter(Boolean);

    decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, newDecorations);
  }, [remoteCursors]);

  return (
    <div className="flex-1 min-h-0 flex flex-col w-full h-full relative">
      <style>{`
        .remote-cursor-caret {
          border-left: 2px solid #ec4899;
          position: relative;
          z-index: 10;
        }
      `}</style>
      <Editor
        height="100%"
        language={monacoLang}
        value={code}
        onChange={(val) => onChange(val ?? "")}
        onMount={handleEditorDidMount}
        theme="vs-dark"
        options={{
          readOnly: readOnly,
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
          fontLigatures: true,
          lineNumbers: "on",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          wordWrap: "on",
          tabSize: 2,
          automaticLayout: true,
          renderLineHighlight: "line",
          cursorBlinking: "smooth",
          cursorSmoothCaretAnimation: "on",
          smoothScrolling: true,
          padding: { top: 16, bottom: 16 },
          scrollbar: {
            verticalScrollbarSize: 6,
            horizontalScrollbarSize: 6,
          },
          bracketPairColorization: { enabled: true },
          suggest: { showIcons: true },
          quickSuggestions: true,
          formatOnPaste: true,
        }}
        className="flex-1"
        loading={
          <div className="flex items-center justify-center h-full text-[#9ca3af] text-sm">
            Loading editor…
          </div>
        }
      />
    </div>
  );
}
