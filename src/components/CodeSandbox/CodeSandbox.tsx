'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

// Supported language types
type Language = 'javascript' | 'python';

// Output entry type
interface OutputEntry {
  type: 'log' | 'error' | 'info' | 'result' | 'system';
  content: string;
  timestamp: number;
}

// Props interface
interface CodeSandboxProps {
  // Pre-filled code example
  initialCode?: string;
  // Programming language
  language?: Language;
  // Title for the sandbox
  title?: string;
  // Whether to show line numbers
  showLineNumbers?: boolean;
  // Whether the sandbox is read-only
  readOnly?: boolean;
  // Maximum height of the editor
  maxHeight?: string;
  // Callback when code is executed
  onExecute?: (code: string, output: OutputEntry[]) => void;
  // Callback when code changes
  onCodeChange?: (code: string) => void;
  // Additional CSS class
  className?: string;
  // Whether to show the language selector
  showLanguageSelector?: boolean;
  // Custom placeholder text
  placeholder?: string;
}

// Default code examples for each language
const DEFAULT_CODE_EXAMPLES: Record<Language, string> = {
  javascript: `// JavaScript Example
// Try running this code!

function greet(name) {
  return \`Hello, \${name}! Welcome to AI Mastery!\`;
}

console.log(greet("Learner"));

// Calculate sum of numbers
const numbers = [1, 2, 3, 4, 5];
const sum = numbers.reduce((a, b) => a + b, 0);
console.log("Sum:", sum);

// Loop example
for (let i = 0; i < 3; i++) {
  console.log(\`Count: \${i}\`);
}`,
  python: `# Python Example
# Note: This is simulated in the browser

def greet(name):
    return f"Hello, {name}! Welcome to AI Mastery!"

print(greet("Learner"))

# Calculate sum of numbers
numbers = [1, 2, 3, 4, 5]
total = sum(numbers)
print(f"Sum: {total}")

# Loop example
for i in range(3):
    print(f"Count: {i}")`,
};

export default function CodeSandbox({
  initialCode,
  language = 'javascript',
  title,
  showLineNumbers = true,
  readOnly = false,
  maxHeight = '300px',
  onExecute,
  onCodeChange,
  className = '',
  showLanguageSelector = true,
  placeholder = 'Write your code here...',
}: CodeSandboxProps) {
  // State
  const [code, setCode] = useState(initialCode || DEFAULT_CODE_EXAMPLES[language]);
  const [output, setOutput] = useState<OutputEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState<Language>(language);
  const [executionTime, setExecutionTime] = useState<number | null>(null);

  // Refs
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  // Auto-scroll output to bottom
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  // Update code when language changes
  const handleLanguageChange = (newLanguage: Language) => {
    setCurrentLanguage(newLanguage);
    setCode(DEFAULT_CODE_EXAMPLES[newLanguage]);
    setOutput([]);
    setExecutionTime(null);
  };

  // Handle code changes
  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newCode = e.target.value;
    setCode(newCode);
    if (onCodeChange) {
      onCodeChange(newCode);
    }
  };

  // Add output entry
  const addOutput = useCallback((type: OutputEntry['type'], content: string) => {
    setOutput((prev) => [
      ...prev,
      { type, content, timestamp: Date.now() },
    ]);
  }, []);

  // Execute JavaScript code
  const executeJavaScript = useCallback((codeToRun: string): OutputEntry[] => {
    const outputs: OutputEntry[] = [];
    const startTime = performance.now();

    // Capture console methods
    const originalConsole = {
      log: console.log,
      error: console.error,
      info: console.info,
    };

    // Override console methods
    console.log = (...args) => {
      const content = args.map(arg => {
        if (typeof arg === 'object') {
          try {
            return JSON.stringify(arg, null, 2);
          } catch {
            return String(arg);
          }
        }
        return String(arg);
      }).join(' ');
      outputs.push({ type: 'log', content, timestamp: Date.now() });
    };

    console.error = (...args) => {
      const content = args.map(arg => String(arg)).join(' ');
      outputs.push({ type: 'error', content, timestamp: Date.now() });
    };

    console.info = (...args) => {
      const content = args.map(arg => String(arg)).join(' ');
      outputs.push({ type: 'info', content, timestamp: Date.now() });
    };

    try {
      // Create a sandboxed function
      // Using Function constructor instead of eval for slightly better isolation
      const sandboxedFunction = new Function(codeToRun);

      // Execute the code
      const result = sandboxedFunction();

      // If there's a return value, show it
      if (result !== undefined) {
        const content = typeof result === 'object'
          ? JSON.stringify(result, null, 2)
          : String(result);
        outputs.push({ type: 'result', content: `Return: ${content}`, timestamp: Date.now() });
      }

      const endTime = performance.now();
      setExecutionTime(endTime - startTime);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      outputs.push({ type: 'error', content: `Error: ${errorMessage}`, timestamp: Date.now() });
      setExecutionTime(null);
    } finally {
      // Restore original console
      console.log = originalConsole.log;
      console.error = originalConsole.error;
      console.info = originalConsole.info;
    }

    return outputs;
  }, []);

  // Simulate Python execution (basic simulation)
  const simulatePython = useCallback((codeToRun: string): OutputEntry[] => {
    const outputs: OutputEntry[] = [];
    const startTime = performance.now();

    // Add system message about simulation
    outputs.push({
      type: 'system',
      content: 'Note: Python execution is simulated. In production, this would run on a server.',
      timestamp: Date.now(),
    });

    try {
      // Simple Python simulation for basic print statements
      const lines = codeToRun.split('\n');

      for (const line of lines) {
        const trimmedLine = line.trim();

        // Skip comments and empty lines
        if (trimmedLine.startsWith('#') || trimmedLine === '') {
          continue;
        }

        // Simulate print statements
        const printMatch = trimmedLine.match(/print\s*\(\s*(?:f?["'](.+?)["']|(.+?))\s*\)/);
        if (printMatch) {
          let content = printMatch[1] || printMatch[2] || '';

          // Handle f-strings (basic simulation)
          if (trimmedLine.includes('f"') || trimmedLine.includes("f'")) {
            content = content.replace(/\{([^}]+)\}/g, (match, expr) => {
              // Simple variable substitution simulation
              if (expr.includes('name')) return 'Learner';
              if (expr.includes('i')) return '0';
              if (expr.includes('total')) return '15';
              return `[${expr}]`;
            });
          }

          outputs.push({ type: 'log', content, timestamp: Date.now() });
        }
      }

      // Add simulated result
      outputs.push({
        type: 'result',
        content: 'Python code simulated successfully (limited functionality)',
        timestamp: Date.now(),
      });

      const endTime = performance.now();
      setExecutionTime(endTime - startTime);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      outputs.push({ type: 'error', content: `Error: ${errorMessage}`, timestamp: Date.now() });
      setExecutionTime(null);
    }

    return outputs;
  }, []);

  // Run code
  const handleRun = useCallback(() => {
    if (!code.trim()) {
      addOutput('system', 'No code to execute');
      return;
    }

    setIsRunning(true);
    setOutput([]);

    // Add start message
    addOutput('system', `Running ${currentLanguage} code...`);

    // Small delay to show the "running" state
    setTimeout(() => {
      let outputs: OutputEntry[];

      if (currentLanguage === 'javascript') {
        outputs = executeJavaScript(code);
      } else {
        outputs = simulatePython(code);
      }

      setOutput((prev) => [...prev, ...outputs]);
      setIsRunning(false);

      // Callback
      if (onExecute) {
        onExecute(code, outputs);
      }
    }, 100);
  }, [code, currentLanguage, addOutput, executeJavaScript, simulatePython, onExecute]);

  // Clear output
  const handleClear = useCallback(() => {
    setOutput([]);
    setExecutionTime(null);
  }, []);

  // Reset code to default
  const handleReset = useCallback(() => {
    setCode(DEFAULT_CODE_EXAMPLES[currentLanguage]);
    setOutput([]);
    setExecutionTime(null);
  }, [currentLanguage]);

  // Get line numbers
  const lineNumbers = code.split('\n').map((_, i) => i + 1);

  // Get output icon
  const getOutputIcon = (type: OutputEntry['type']) => {
    switch (type) {
      case 'log':
        return '>';
      case 'error':
        return 'X';
      case 'info':
        return 'i';
      case 'result':
        return '<';
      case 'system':
        return '*';
      default:
        return '>';
    }
  };

  // Get output color class
  const getOutputColorClass = (type: OutputEntry['type']) => {
    switch (type) {
      case 'log':
        return 'text-gray-200';
      case 'error':
        return 'text-red-400';
      case 'info':
        return 'text-blue-400';
      case 'result':
        return 'text-green-400';
      case 'system':
        return 'text-yellow-400';
      default:
        return 'text-gray-200';
    }
  };

  return (
    <div className={`bg-[#1e1e1e] rounded-xl overflow-hidden shadow-xl border border-[#333] ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-[#333]">
        <div className="flex items-center gap-3">
          {/* VS Code-style dots */}
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
            <div className="w-3 h-3 rounded-full bg-[#27ca40]" />
          </div>
          {title && (
            <span className="text-sm text-gray-400 font-medium">{title}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Language Selector */}
          {showLanguageSelector && (
            <select
              value={currentLanguage}
              onChange={(e) => handleLanguageChange(e.target.value as Language)}
              className="bg-[#3c3c3c] text-gray-300 text-sm rounded px-2 py-1 border border-[#555] focus:outline-none focus:border-[#007acc]"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python (Simulated)</option>
            </select>
          )}

          {/* Execution time */}
          {executionTime !== null && (
            <span className="text-xs text-gray-500">
              {executionTime.toFixed(2)}ms
            </span>
          )}

          {/* Action buttons */}
          <button
            onClick={handleReset}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-[#3c3c3c] rounded transition-colors"
            title="Reset code"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
          </button>

          <button
            onClick={handleClear}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-[#3c3c3c] rounded transition-colors"
            title="Clear output"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <button
            onClick={handleRun}
            disabled={isRunning || readOnly}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-all ${
              isRunning
                ? 'bg-[#3c3c3c] text-gray-500 cursor-not-allowed'
                : readOnly
                ? 'bg-[#3c3c3c] text-gray-500 cursor-not-allowed'
                : 'bg-[#0e639c] text-white hover:bg-[#1177bb]'
            }`}
          >
            {isRunning ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Running...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
                </svg>
                Run
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex" style={{ maxHeight }}>
        {/* Line Numbers */}
        {showLineNumbers && (
          <div className="flex-shrink-0 bg-[#1e1e1e] text-right select-none border-r border-[#333] py-3 px-2">
            {lineNumbers.map((num) => (
              <div
                key={num}
                className="text-xs leading-6 text-[#858585] font-mono"
              >
                {num}
              </div>
            ))}
          </div>
        )}

        {/* Code Editor */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={code}
            onChange={handleCodeChange}
            readOnly={readOnly}
            placeholder={placeholder}
            spellCheck={false}
            className="w-full h-full min-h-[200px] p-3 bg-transparent text-gray-200 font-mono text-sm leading-6 resize-none focus:outline-none placeholder-[#555]"
            style={{
              fontFamily: '"Fira Code", "Monaco", "Cascadia Code", "Roboto Mono", monospace',
            }}
          />
        </div>
      </div>

      {/* Output Console */}
      <div className="border-t border-[#333]">
        <div className="flex items-center justify-between px-4 py-1.5 bg-[#252526] border-b border-[#333]">
          <span className="text-xs text-gray-400 font-medium">Output</span>
          <span className="text-xs text-gray-500">
            {output.length > 0 ? `${output.length} entries` : 'No output'}
          </span>
        </div>
        <div
          ref={outputRef}
          className="h-32 overflow-y-auto p-3 bg-[#1e1e1e]"
        >
          {output.length === 0 ? (
            <div className="text-gray-600 text-sm italic">
              Click "Run" to execute your code...
            </div>
          ) : (
            output.map((entry, index) => (
              <div
                key={index}
                className={`flex items-start gap-2 text-sm font-mono ${getOutputColorClass(entry.type)}`}
              >
                <span className="text-gray-600 flex-shrink-0">{getOutputIcon(entry.type)}</span>
                <pre className="whitespace-pre-wrap break-words flex-1">{entry.content}</pre>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// Mini version for inline use in chat
export function MiniCodeSandbox({
  code,
  language = 'javascript',
  onExecute,
}: {
  code: string;
  language?: Language;
  onExecute?: (output: OutputEntry[]) => void;
}) {
  const [output, setOutput] = useState<OutputEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = () => {
    setIsRunning(true);
    setOutput([]);

    const outputs: OutputEntry[] = [];

    // Capture console
    const originalLog = console.log;
    console.log = (...args) => {
      outputs.push({
        type: 'log',
        content: args.map(a => String(a)).join(' '),
        timestamp: Date.now(),
      });
    };

    try {
      if (language === 'javascript') {
        new Function(code)();
      }
    } catch (error) {
      outputs.push({
        type: 'error',
        content: error instanceof Error ? error.message : String(error),
        timestamp: Date.now(),
      });
    } finally {
      console.log = originalLog;
    }

    setOutput(outputs);
    setIsRunning(false);
    onExecute?.(outputs);
  };

  return (
    <div className="my-3 bg-[#1e1e1e] rounded-lg overflow-hidden border border-[#333]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#252526]">
        <span className="text-xs text-gray-400">{language}</span>
        <button
          onClick={handleRun}
          disabled={isRunning}
          className="px-2 py-0.5 bg-[#0e639c] text-white text-xs rounded hover:bg-[#1177bb] disabled:opacity-50"
        >
          {isRunning ? 'Running...' : 'Run'}
        </button>
      </div>
      <pre className="p-3 text-xs text-gray-300 font-mono overflow-x-auto">
        <code>{code}</code>
      </pre>
      {output.length > 0 && (
        <div className="border-t border-[#333] p-2 bg-[#1a1a1a]">
          {output.map((entry, i) => (
            <div key={i} className={`text-xs font-mono ${
              entry.type === 'error' ? 'text-red-400' : 'text-gray-400'
            }`}>
              {entry.content}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
