import * as React from 'react';
import { useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';

export interface EditorMarker {
  line: number;
  column: number;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  language?: string;
  readOnly?: boolean;
  markers?: EditorMarker[];
}

export function CodeEditor({ 
  code, 
  onChange, 
  language = 'javascript', 
  readOnly = false,
  markers = []
}: CodeEditorProps) {
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  // Update markers when they change
  React.useEffect(() => {
    if (editorRef.current && monacoRef.current) {
      const editor = editorRef.current;
      const monaco = monacoRef.current;
      const model = editor.getModel();
      if (model) {
        monaco.editor.setModelMarkers(model, 'owner', markers.map(m => ({
          startLineNumber: m.line,
          startColumn: m.column,
          endLineNumber: m.line,
          endColumn: model.getLineMaxColumn(m.line),
          message: m.message,
          severity: m.severity === 'error' ? monaco.MarkerSeverity.Error : 
                    m.severity === 'warning' ? monaco.MarkerSeverity.Warning : 
                    monaco.MarkerSeverity.Info
        })));
      }
    }
  }, [markers, editorRef.current, monacoRef.current]);

  // Map our language names to Monaco Editor language IDs
  const getMonacoLanguage = (lang: string) => {
    const languageMap: Record<string, string> = {
      'javascript': 'javascript',
      'python': 'python',
      'cpp': 'cpp',
      'java': 'java',
      'csharp': 'csharp',
      'ruby': 'ruby',
      'go': 'go',
      'php': 'php',
      'swift': 'swift',
      'rust': 'rust'
    };
    return languageMap[lang] || 'javascript';
  };

  return (
    <div className="w-full h-full min-h-[300px] rounded-lg overflow-hidden border border-border">
      <Editor
        height="100%"
        language={getMonacoLanguage(language)}
        value={code}
        onChange={(value) => onChange(value || '')}
        onMount={handleEditorDidMount}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          readOnly,
          padding: { top: 16, bottom: 16 },
        }}
      />
    </div>
  );
}
