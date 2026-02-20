// Prompt Quality Scorer
// Analyzes and scores prompt quality based on structure, specificity, and best practices

export interface PromptQualityResult {
  score: number; // 0-100
  breakdown: {
    lengthScore: number;
    structureScore: number;
    specificityScore: number;
    clarityScore: number;
  };
  suggestions: string[];
  hasRole: boolean;
    hasGoal: boolean;
    hasContext: boolean;
    hasConstraints: boolean;
}

export interface PromptComparison {
  firstAttempt: PromptQualityResult;
  lastAttempt: PromptQualityResult;
  improvement: number; // percentage
  improvedAreas: string[];
}

// Check if prompt has a role/persona definition
function checkForRole(prompt: string): { hasRole: boolean; score: number } {
  const roleIndicators = [
    /you are (a|an|the)/i,
    /act as (a|an|the)/i,
    /作为/i,
    /你是/i,
    /扮演/i,
    /role:?/i,
    /角色:?/i,
    /persona:?/i,
  ];

  const hasRole = roleIndicators.some(pattern => pattern.test(prompt));
  return { hasRole, score: hasRole ? 25 : 0 };
}

// Check if prompt has a clear goal/task
function checkForGoal(prompt: string): { hasGoal: boolean; score: number } {
  const goalIndicators = [
    /please/i,
    /help me/i,
    /i want/i,
    /i need/i,
    /create/i,
    /write/i,
    /analyze/i,
    /explain/i,
    /generate/i,
    /task:?/i,
    /goal:?/i,
    /objective:?/i,
    /请/i,
    /帮我/i,
    /我需要/i,
    /我想要/i,
    /生成/i,
    /分析/i,
    /解释/i,
    /写作/i,
  ];

  const hasGoal = goalIndicators.some(pattern => pattern.test(prompt));
  return { hasGoal, score: hasGoal ? 25 : 0 };
}

// Check if prompt provides context
function checkForContext(prompt: string): { hasContext: boolean; score: number } {
  const contextIndicators = [
    /context:?/i,
    /background:?/i,
    /situation:?/i,
    /currently/i,
    /背景/i,
    /情况/i,
    /当前/i,
    /现状/i,
    /given that/i,
    /considering/i,
    /for example/i,
    /例如/i,
    /比如/i,
  ];

  const hasContext = contextIndicators.some(pattern => pattern.test(prompt));
  return { hasContext, score: hasContext ? 25 : 0 };
}

// Check if prompt has constraints/output format
function checkForConstraints(prompt: string): { hasConstraints: boolean; score: number } {
  const constraintIndicators = [
    /format:?/i,
    /output:?/i,
    /must/i,
    /should/i,
    /do not/i,
    /don't/i,
    /限制/i,
    /要求/i,
    /格式/i,
    /输出/i,
    /不要/i,
    /必须/i,
    /should be/i,
    /in the form of/i,
    /as a list/i,
    /bullet points/i,
    /json/i,
    /markdown/i,
    /table/i,
  ];

  const hasConstraints = constraintIndicators.some(pattern => pattern.test(prompt));
  return { hasConstraints, score: hasConstraints ? 25 : 0 };
}

// Check length appropriateness
function checkLength(prompt: string): { score: number; suggestion?: string } {
  const wordCount = prompt.trim().split(/\s+/).length;
  const charCount = prompt.length;

  // Too short (less than 10 words or 50 chars)
  if (wordCount < 10 || charCount < 50) {
    return {
      score: 10,
      suggestion: 'Consider adding more details to make your prompt more specific and clear.',
    };
  }

  // Good length (10-200 words)
  if (wordCount >= 10 && wordCount <= 200) {
    return { score: 25 };
  }

  // Acceptable length (200-400 words)
  if (wordCount <= 400) {
    return { score: 20 };
  }

  // Too long (more than 400 words)
  return {
    score: 15,
    suggestion: 'Your prompt is quite long. Consider breaking it into smaller, focused parts.',
  };
}

// Check specificity level
function checkSpecificity(prompt: string): { score: number; suggestions: string[] } {
  const suggestions: string[] = [];
  let score = 0;

  // Check for specific examples
  if (/example:?/i.test(prompt) || /例如/i.test(prompt) || /比如/i.test(prompt)) {
    score += 10;
  } else {
    suggestions.push('Adding examples can help clarify your expectations.');
  }

  // Check for specific numbers or quantities
  if (/\d+/.test(prompt)) {
    score += 10;
  }

  // Check for specific format mentions
  if (/step|步骤/i.test(prompt)) {
    score += 5;
  }

  // Check for specific tone or style
  if (/tone|风格|语气/i.test(prompt) || /formal|casual|professional/i.test(prompt)) {
    score += 5;
  } else {
    suggestions.push('Specify the desired tone or style for better results.');
  }

  return { score: Math.min(score, 25), suggestions };
}

// Check clarity
function checkClarity(prompt: string): { score: number; suggestions: string[] } {
  const suggestions: string[] = [];
  let score = 25;

  // Check for ambiguous words
  const ambiguousWords = ['something', 'stuff', 'things', 'it', '一些', '东西'];
  const hasAmbiguous = ambiguousWords.some(word =>
    new RegExp(`\\b${word}\\b`, 'i').test(prompt)
  );

  if (hasAmbiguous) {
    score -= 5;
    suggestions.push('Replace vague words with specific terms for clarity.');
  }

  // Check for run-on sentences (very long sentences without punctuation)
  const sentences = prompt.split(/[.!?。!?]/);
  const avgSentenceLength = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / sentences.length;

  if (avgSentenceLength > 40) {
    score -= 5;
    suggestions.push('Break down long sentences for better readability.');
  }

  // Check for proper punctuation
  if (!/[.!?。!?]$/.test(prompt.trim())) {
    score -= 3;
  }

  return { score: Math.max(score, 0), suggestions };
}

// Main scoring function
export function scorePromptQuality(prompt: string): PromptQualityResult {
  if (!prompt || prompt.trim().length === 0) {
    return {
      score: 0,
      breakdown: {
        lengthScore: 0,
        structureScore: 0,
        specificityScore: 0,
        clarityScore: 0,
      },
      suggestions: ['Please provide a prompt to evaluate.'],
      hasRole: false,
      hasGoal: false,
      hasContext: false,
      hasConstraints: false,
    };
  }

  // Check structure elements
  const roleCheck = checkForRole(prompt);
  const goalCheck = checkForGoal(prompt);
  const contextCheck = checkForContext(prompt);
  const constraintsCheck = checkForConstraints(prompt);

  const structureScore = (
    roleCheck.score +
    goalCheck.score +
    contextCheck.score +
    constraintsCheck.score
  ) / 4;

  // Check length
  const lengthResult = checkLength(prompt);
  const lengthScore = lengthResult.score;

  // Check specificity
  const specificityResult = checkSpecificity(prompt);
  const specificityScore = specificityResult.score;

  // Check clarity
  const clarityResult = checkClarity(prompt);
  const clarityScore = clarityResult.score;

  // Calculate total score (weighted)
  const totalScore = (
    structureScore * 0.4 +
    lengthScore * 0.2 +
    specificityScore * 0.2 +
    clarityScore * 0.2
  );

  // Compile suggestions
  const suggestions: string[] = [];
  if (lengthResult.suggestion) suggestions.push(lengthResult.suggestion);
  suggestions.push(...specificityResult.suggestions);
  suggestions.push(...clarityResult.suggestions);

  if (!roleCheck.hasRole) {
    suggestions.push('Consider defining a role or persona for the AI to adopt.');
  }
  if (!goalCheck.hasGoal) {
    suggestions.push('Make your goal or task more explicit.');
  }
  if (!contextCheck.hasContext) {
    suggestions.push('Provide relevant background or context.');
  }
  if (!constraintsCheck.hasConstraints) {
    suggestions.push('Specify any constraints or desired output format.');
  }

  return {
    score: Math.round(totalScore),
    breakdown: {
      lengthScore: Math.round(lengthScore),
      structureScore: Math.round(structureScore),
      specificityScore: Math.round(specificityScore),
      clarityScore: Math.round(clarityScore),
    },
    suggestions: suggestions.slice(0, 5), // Limit to 5 suggestions
    hasRole: roleCheck.hasRole,
    hasGoal: goalCheck.hasGoal,
    hasContext: contextCheck.hasContext,
    hasConstraints: constraintsCheck.hasConstraints,
  };
}

// Compare first and last prompt attempts
export function comparePromptQuality(
  firstPrompt: string,
  lastPrompt: string
): PromptComparison {
  const firstAttempt = scorePromptQuality(firstPrompt);
  const lastAttempt = scorePromptQuality(lastPrompt);

  // Calculate improvement percentage
  let improvement = 0;
  if (firstAttempt.score > 0) {
    improvement = ((lastAttempt.score - firstAttempt.score) / firstAttempt.score) * 100;
  } else if (lastAttempt.score > 0) {
    improvement = 100; // Went from 0 to something
  }

  // Identify improved areas
  const improvedAreas: string[] = [];

  if (!firstAttempt.hasRole && lastAttempt.hasRole) {
    improvedAreas.push('Added role definition');
  }
  if (!firstAttempt.hasGoal && lastAttempt.hasGoal) {
    improvedAreas.push('Made goal more explicit');
  }
  if (!firstAttempt.hasContext && lastAttempt.hasContext) {
    improvedAreas.push('Added context');
  }
  if (!firstAttempt.hasConstraints && lastAttempt.hasConstraints) {
    improvedAreas.push('Added constraints');
  }
  if (lastAttempt.breakdown.lengthScore > firstAttempt.breakdown.lengthScore) {
    improvedAreas.push('Improved length');
  }
  if (lastAttempt.breakdown.specificityScore > firstAttempt.breakdown.specificityScore) {
    improvedAreas.push('Increased specificity');
  }
  if (lastAttempt.breakdown.clarityScore > firstAttempt.breakdown.clarityScore) {
    improvedAreas.push('Enhanced clarity');
  }

  return {
    firstAttempt,
    lastAttempt,
    improvement: Math.round(improvement),
    improvedAreas,
  };
}

// Get quality level description
export function getQualityLevel(score: number): { level: string; description: string; color: string } {
  if (score >= 80) {
    return {
      level: 'Excellent',
      description: 'This prompt is well-structured and specific.',
      color: '#10B981', // green
    };
  }
  if (score >= 60) {
    return {
      level: 'Good',
      description: 'This prompt has good structure but could be more specific.',
      color: '#3B82F6', // blue
    };
  }
  if (score >= 40) {
    return {
      level: 'Fair',
      description: 'This prompt needs improvement in structure and clarity.',
      color: '#F59E0B', // yellow
    };
  }
  if (score >= 20) {
    return {
      level: 'Needs Work',
      description: 'This prompt is missing key elements for effective AI interaction.',
      color: '#F97316', // orange
    };
  }
  return {
    level: 'Poor',
    description: 'This prompt requires significant improvement.',
    color: '#EF4444', // red
  };
}
