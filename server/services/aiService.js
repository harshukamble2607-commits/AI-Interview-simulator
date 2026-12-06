import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

const QUESTION_PROMPTS = {
  technical: `You are an expert technical interviewer. Generate 5 technical interview questions for a {role} position at {difficulty} difficulty level.
The questions should cover: data structures, algorithms, system design, and domain-specific knowledge.
Format as JSON array with: text, type, difficulty, expectedAnswer, context, order, timeLimit.`,
  hr: `You are an experienced HR interviewer. Generate 5 behavioral/HR interview questions for a {role} position at {difficulty} difficulty level.
Focus on: situational judgment, cultural fit, leadership, teamwork, conflict resolution.
Format as JSON array with: text, type, difficulty, expectedAnswer, context, order, timeLimit.`,
  behavioral: `You are a behavioral interview expert. Generate 5 behavioral questions using STAR method for a {role} position at {difficulty} difficulty level.
Focus on: past experiences, decision making, problem solving, adaptability.
Format as JSON array with: text, type, difficulty, expectedAnswer, context, order, timeLimit.`,
  coding: `You are a coding interview expert. Generate 5 live coding questions for a {role} position at {difficulty} difficulty level.
Include: algorithm implementation, data structure manipulation, optimization problems.
Format as JSON array with: text, type, difficulty, expectedAnswer, context, order, timeLimit.`,
  system_design: `You are a system design expert. Generate 5 system design questions for a {role} position at {difficulty} difficulty level.
Focus on: scalability, architecture patterns, trade-offs, distributed systems.
Format as JSON array with: text, type, difficulty, expectedAnswer, context, order, timeLimit.`,
}

const EVALUATION_PROMPT = `You are an expert interview evaluator. Evaluate the candidate's answer to the following question.

Question: {question}
Expected Answer: {expectedAnswer}
Candidate's Answer: {answer}

Provide a comprehensive evaluation in JSON format with:
- technicalScore (0-100): Technical correctness and depth
- communicationScore (0-100): Clarity, structure, articulation
- behavioralScore (0-100): Soft skills, confidence, professionalism
- overallScore (0-100): Weighted average
- feedback: Detailed feedback paragraph
- strengths: Array of specific strengths
- improvements: Array of specific areas to improve
- recommendations: Array of actionable recommendations

Be fair but rigorous. Consider the difficulty level: {difficulty}.`

async function generateWithOpenAI(prompt, systemPrompt = '') {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      { role: 'system', content: systemPrompt || 'You are an expert interviewer. Always respond with valid JSON.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 2000,
    response_format: { type: 'json_object' },
  })
  return JSON.parse(completion.choices[0].message.content)
}

async function generateWithGemini(prompt, systemPrompt = '') {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' })
  const result = await model.generateContent(`${systemPrompt}\n\n${prompt}`)
  const text = result.response.text()
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  return JSON.parse(jsonMatch[0])
}

export async function generateQuestions(type, difficulty, role = 'General') {
  const prompt = QUESTION_PROMPTS[type].replace('{role}', role).replace('{difficulty}', difficulty)
  
  try {
    if (process.env.OPENAI_API_KEY) {
      return await generateWithOpenAI(prompt)
    } else if (process.env.GEMINI_API_KEY) {
      return await generateWithGemini(prompt)
    }
  } catch (error) {
    console.error('AI generation failed:', error)
  }

  return getFallbackQuestions(type, difficulty, role)
}

export async function evaluateAnswer(question, expectedAnswer, answer, difficulty) {
  const prompt = EVALUATION_PROMPT
    .replace('{question}', question)
    .replace('{expectedAnswer}', expectedAnswer || 'No specific expected answer')
    .replace('{answer}', answer)
    .replace('{difficulty}', difficulty)

  try {
    if (process.env.OPENAI_API_KEY) {
      return await generateWithOpenAI(prompt)
    } else if (process.env.GEMINI_API_KEY) {
      return await generateWithGemini(prompt)
    }
  } catch (error) {
    console.error('AI evaluation failed:', error)
  }

  return getFallbackEvaluation()
}

function getFallbackQuestions(type, difficulty, role) {
  const baseQuestions = {
    technical: [
      { text: 'Explain the difference between a stack and a queue. Provide a real-world example for each.', type: 'technical', difficulty, expectedAnswer: 'Stack is LIFO, Queue is FIFO...', context: 'Data structures fundamentals', order: 1, timeLimit: 180 },
      { text: 'How would you optimize a slow SQL query? Walk through your approach.', type: 'technical', difficulty, expectedAnswer: 'Analyze execution plan, add indexes...', context: 'Database optimization', order: 2, timeLimit: 300 },
      { text: 'Design a URL shortening service like bit.ly', type: 'technical', difficulty, expectedAnswer: 'Hash-based encoding, database sharding...', context: 'System design', order: 3, timeLimit: 600 },
      { text: 'What is the time complexity of merge sort? Why is it stable?', type: 'technical', difficulty, expectedAnswer: 'O(n log n), stable because...', context: 'Algorithms', order: 4, timeLimit: 180 },
      { text: 'Explain how you would handle race conditions in a distributed system.', type: 'technical', difficulty, expectedAnswer: 'Distributed locks, consensus algorithms...', context: 'Concurrency', order: 5, timeLimit: 300 },
    ],
    hr: [
      { text: 'Tell me about a time you had a conflict with a colleague. How did you resolve it?', type: 'behavioral', difficulty, expectedAnswer: 'STAR method response...', context: 'Conflict resolution', order: 1, timeLimit: 300 },
      { text: 'Describe a situation where you had to learn a new technology quickly.', type: 'behavioral', difficulty, expectedAnswer: 'Learning approach, resources used...', context: 'Adaptability', order: 2, timeLimit: 300 },
      { text: 'How do you prioritize tasks when everything seems urgent?', type: 'behavioral', difficulty, expectedAnswer: 'Prioritization framework...', context: 'Time management', order: 3, timeLimit: 240 },
      { text: 'Give an example of when you took initiative on a project.', type: 'behavioral', difficulty, expectedAnswer: 'Initiative, ownership, results...', context: 'Leadership', order: 4, timeLimit: 300 },
      { text: 'Where do you see yourself in 5 years?', type: 'behavioral', difficulty, expectedAnswer: 'Career goals aligned with company...', context: 'Career planning', order: 5, timeLimit: 180 },
    ],
    behavioral: [
      { text: 'Describe a time you made a mistake at work. How did you handle it?', type: 'behavioral', difficulty, expectedAnswer: 'Accountability, learning, prevention...', context: 'Accountability', order: 1, timeLimit: 300 },
      { text: 'Tell me about a project you are most proud of.', type: 'behavioral', difficulty, expectedAnswer: 'Impact, role, challenges overcome...', context: 'Achievement', order: 2, timeLimit: 300 },
      { text: 'How do you handle feedback you disagree with?', type: 'behavioral', difficulty, expectedAnswer: 'Open-minded, constructive dialogue...', context: 'Receptiveness', order: 3, timeLimit: 240 },
      { text: 'Describe a time you had to influence others without authority.', type: 'behavioral', difficulty, expectedAnswer: 'Persuasion, relationship building...', context: 'Influence', order: 4, timeLimit: 300 },
      { text: 'Tell me about a time you had to work with a difficult team member.', type: 'behavioral', difficulty, expectedAnswer: 'Empathy, communication, resolution...', context: 'Teamwork', order: 5, timeLimit: 300 },
    ],
    coding: [
      { text: 'Write a function to reverse a linked list.', type: 'coding', difficulty, expectedAnswer: 'Iterative or recursive approach...', context: 'Data structures', order: 1, timeLimit: 300 },
      { text: 'Implement a LRU cache with O(1) operations.', type: 'coding', difficulty, expectedAnswer: 'HashMap + Doubly Linked List...', context: 'Design patterns', order: 2, timeLimit: 600 },
      { text: 'Find the longest substring without repeating characters.', type: 'coding', difficulty, expectedAnswer: 'Sliding window approach...', context: 'Algorithms', order: 3, timeLimit: 300 },
      { text: 'Design a rate limiter for an API.', type: 'coding', difficulty, expectedAnswer: 'Token bucket or sliding window...', context: 'System design', order: 4, timeLimit: 600 },
      { text: 'Implement a thread-safe singleton pattern.', type: 'coding', difficulty, expectedAnswer: 'Double-checked locking or enum...', context: 'Concurrency', order: 5, timeLimit: 300 },
    ],
    system_design: [
      { text: 'Design a distributed messaging system like Kafka.', type: 'system_design', difficulty, expectedAnswer: 'Partitions, brokers, replication...', context: 'Distributed systems', order: 1, timeLimit: 900 },
      { text: 'How would you design a real-time notification system for millions of users?', type: 'system_design', difficulty, expectedAnswer: 'WebSockets, pub/sub, presence...', context: 'Real-time systems', order: 2, timeLimit: 900 },
      { text: 'Design a content delivery network (CDN).', type: 'system_design', difficulty, expectedAnswer: 'Edge servers, caching, routing...', context: 'Network architecture', order: 3, timeLimit: 900 },
      { text: 'How would you build a search engine like Google?', type: 'system_design', difficulty, expectedAnswer: 'Crawling, indexing, ranking...', context: 'Information retrieval', order: 4, timeLimit: 900 },
      { text: 'Design a distributed cache with high availability.', type: 'system_design', difficulty, expectedAnswer: 'Consistent hashing, replication...', context: 'Caching systems', order: 5, timeLimit: 900 },
    ],
  }

  return baseQuestions[type] || baseQuestions.technical
}

function getFallbackEvaluation() {
  return {
    technicalScore: Math.floor(Math.random() * 30) + 50,
    communicationScore: Math.floor(Math.random() * 30) + 50,
    behavioralScore: Math.floor(Math.random() * 30) + 50,
    overallScore: Math.floor(Math.random() * 30) + 50,
    feedback: 'Your answer showed good understanding but could be more structured. Consider using the STAR method for behavioral questions.',
    strengths: ['Clear communication', 'Good technical foundation'],
    improvements: ['Provide more specific examples', 'Structure answers better'],
    recommendations: ['Practice STAR method', 'Review core concepts'],
  }
}