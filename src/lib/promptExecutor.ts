// Prompt Executor
// Executes prompts via API and compares outputs

export interface ExecutionResult {
  content: string;
  error?: string;
  duration: number; // in milliseconds
}

export interface OutputQuality {
  length: number;
  wordCount: number;
  hasStructure: boolean;
  structureIndicators: string[];
  estimatedReadability: 'low' | 'medium' | 'high';
}

export interface DifferenceHighlight {
  type: 'added' | 'removed' | 'changed';
  text: string;
  position: { start: number; end: number };
}

// Execute a single prompt via the demo API
export async function executePrompt(
  prompt: string,
  skillId: string,
  signal?: AbortSignal
): Promise<ExecutionResult> {
  const startTime = Date.now();

  try {
    const response = await fetch('/api/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        skillId,
        mode: 'single',
      }),
      signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      content: data.output || '',
      duration: Date.now() - startTime,
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return {
        content: '',
        error: 'Request cancelled',
        duration: Date.now() - startTime,
      };
    }

    return {
      content: '',
      error: error instanceof Error ? error.message : 'Unknown error',
      duration: Date.now() - startTime,
    };
  }
}

// Execute both prompts in parallel
export async function executePrompts(
  badPrompt: string,
  goodPrompt: string,
  skillId: string,
  signal?: AbortSignal
): Promise<{ badOutput: ExecutionResult; goodOutput: ExecutionResult }> {
  const startTime = Date.now();

  try {
    const response = await fetch('/api/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        badPrompt,
        goodPrompt,
        skillId,
        mode: 'compare',
      }),
      signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API error: ${response.status}`);
    }

    const data = await response.json();
    const totalDuration = Date.now() - startTime;

    return {
      badOutput: {
        content: data.badOutput || '',
        duration: totalDuration / 2, // Approximate
      },
      goodOutput: {
        content: data.goodOutput || '',
        duration: totalDuration / 2,
      },
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return {
        badOutput: { content: '', error: 'Request cancelled', duration: 0 },
        goodOutput: { content: '', error: 'Request cancelled', duration: 0 },
      };
    }

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      badOutput: { content: '', error: errorMessage, duration: 0 },
      goodOutput: { content: '', error: errorMessage, duration: 0 },
    };
  }
}

// Analyze output quality
export function analyzeOutputQuality(output: string): OutputQuality {
  const length = output.length;
  const wordCount = output.split(/\s+/).filter(Boolean).length;

  // Check for structure indicators
  const structureIndicators: string[] = [];
  const structurePatterns = [
    { pattern: /^#{1,6}\s/gm, name: 'headers' },
    { pattern: /^\s*[-*+]\s/gm, name: 'bullet lists' },
    { pattern: /^\s*\d+\.\s/gm, name: 'numbered lists' },
    { pattern: /```/g, name: 'code blocks' },
    { pattern: /\|.+\|/g, name: 'tables' },
    { pattern: /\*\*.+\*\*/g, name: 'bold text' },
    { pattern: /^>\s/gm, name: 'blockquotes' },
    { pattern: /---/g, name: 'dividers' },
  ];

  for (const { pattern, name } of structurePatterns) {
    if (pattern.test(output)) {
      structureIndicators.push(name);
    }
  }

  const hasStructure = structureIndicators.length > 0;

  // Estimate readability based on structure and length
  let estimatedReadability: 'low' | 'medium' | 'high' = 'low';
  if (hasStructure && wordCount > 50) {
    estimatedReadability = 'high';
  } else if (wordCount > 20 || hasStructure) {
    estimatedReadability = 'medium';
  }

  return {
    length,
    wordCount,
    hasStructure,
    structureIndicators,
    estimatedReadability,
  };
}

// Compare two outputs and find differences
export function compareOutputs(
  badOutput: string,
  goodOutput: string
): {
  summary: string;
  badQuality: OutputQuality;
  goodQuality: OutputQuality;
  improvements: string[];
} {
  const badQuality = analyzeOutputQuality(badOutput);
  const goodQuality = analyzeOutputQuality(goodOutput);

  const improvements: string[] = [];

  // Compare length
  if (goodQuality.length > badQuality.length * 1.2) {
    improvements.push(`内容更丰富 (${Math.round((goodQuality.length / badQuality.length - 1) * 100)}% 更详细)`);
  }

  // Compare structure
  if (!badQuality.hasStructure && goodQuality.hasStructure) {
    improvements.push(`增加了结构化格式 (${goodQuality.structureIndicators.join(', ')})`);
  } else if (goodQuality.structureIndicators.length > badQuality.structureIndicators.length) {
    const newStructures = goodQuality.structureIndicators.filter(
      s => !badQuality.structureIndicators.includes(s)
    );
    if (newStructures.length > 0) {
      improvements.push(`结构更清晰 (新增: ${newStructures.join(', ')})`);
    }
  }

  // Compare word count
  if (goodQuality.wordCount > badQuality.wordCount * 1.3) {
    improvements.push(`覆盖更全面 (${goodQuality.wordCount} vs ${badQuality.wordCount} 词)`);
  }

  // Compare readability
  const readabilityOrder = { low: 0, medium: 1, high: 2 };
  if (readabilityOrder[goodQuality.estimatedReadability] > readabilityOrder[badQuality.estimatedReadability]) {
    improvements.push(`可读性提升 (${goodQuality.estimatedReadability})`);
  }

  // Generate summary
  let summary = '';
  if (improvements.length === 0) {
    summary = '好提示词的输出与差提示词相近，可能需要更具体的提示词设计来体现差异。';
  } else {
    summary = `好提示词的输出明显优于差提示词，主要体现在：${improvements.join('、')}。`;
  }

  return {
    summary,
    badQuality,
    goodQuality,
    improvements,
  };
}

// Highlight differences between two texts (simple diff)
export function highlightDifferences(
  oldText: string,
  newText: string
): { oldHighlighted: string; newHighlighted: string } {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');

  const oldHighlighted = oldLines
    .map((line, index) => {
      if (!newLines.includes(line)) {
        return `<del class="bg-red-100 text-red-700 line-through">${escapeHtml(line)}</del>`;
      }
      return escapeHtml(line);
    })
    .join('\n');

  const newHighlighted = newLines
    .map((line, index) => {
      if (!oldLines.includes(line)) {
        return `<ins class="bg-green-100 text-green-700 no-underline">${escapeHtml(line)}</ins>`;
      }
      return escapeHtml(line);
    })
    .join('\n');

  return { oldHighlighted, newHighlighted };
}

// Escape HTML for safe display
function escapeHtml(text: string): string {
  const div = { innerHTML: '' };
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// Streaming executor for better UX
export async function executePromptStreaming(
  prompt: string,
  skillId: string,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal
): Promise<ExecutionResult> {
  const startTime = Date.now();

  try {
    const response = await fetch('/api/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        skillId,
        mode: 'stream',
      }),
      signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API error: ${response.status}`);
    }

    // Check if streaming is supported
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/event-stream')) {
      // Non-streaming response
      const data = await response.json();
      return {
        content: data.output || '',
        duration: Date.now() - startTime,
      };
    }

    // Handle streaming response
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let fullContent = '';

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim() !== '');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const json = JSON.parse(data);
              const content = json.content || '';
              if (content) {
                fullContent += content;
                onChunk(content);
              }
            } catch {
              // Try parsing as plain text
              if (data && data !== '[DONE]') {
                fullContent += data;
                onChunk(data);
              }
            }
          }
        }
      }
    }

    return {
      content: fullContent,
      duration: Date.now() - startTime,
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return {
        content: '',
        error: 'Request cancelled',
        duration: Date.now() - startTime,
      };
    }

    return {
      content: '',
      error: error instanceof Error ? error.message : 'Unknown error',
      duration: Date.now() - startTime,
    };
  }
}
