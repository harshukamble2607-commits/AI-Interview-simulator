import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { interviewService } from '../services/interviewService'

const InterviewContext = createContext(null)

export function InterviewProvider({ children }) {
  const [interviews, setInterviews] = useState([])
  const [currentInterview, setCurrentInterview] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [behavioralData, setBehavioralData] = useState({
    eyeContact: [],
    headPose: [],
    attention: [],
    confidence: [],
  })

  const fetchInterviews = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await interviewService.getInterviews()
      setInterviews(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const createInterview = useCallback(async (type, difficulty, role) => {
    setLoading(true)
    setError(null)
    try {
      const data = await interviewService.createInterview(type, difficulty, role)
      setCurrentInterview(data)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const startInterview = useCallback(async (interviewId) => {
    setLoading(true)
    setError(null)
    try {
      const data = await interviewService.startInterview(interviewId)
      setCurrentInterview(data)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getNextQuestion = useCallback(async (interviewId) => {
    setLoading(true)
    setError(null)
    try {
      const data = await interviewService.getNextQuestion(interviewId)
      setCurrentQuestion(data)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const submitAnswer = useCallback(async (interviewId, questionId, answer, audioBlob) => {
    setLoading(true)
    setError(null)
    try {
      const data = await interviewService.submitAnswer(interviewId, questionId, answer, audioBlob)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const completeInterview = useCallback(async (interviewId) => {
    setLoading(true)
    setError(null)
    try {
      const data = await interviewService.completeInterview(interviewId)
      setCurrentInterview(data)
      setCurrentQuestion(null)
      await fetchInterviews()
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [fetchInterviews])

  const getInterviewReport = useCallback(async (interviewId) => {
    setLoading(true)
    setError(null)
    try {
      const data = await interviewService.getReport(interviewId)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const updateBehavioralData = useCallback((data) => {
    setBehavioralData(prev => ({
      ...prev,
      ...data,
    }))
  }, [])

  const resetBehavioralData = useCallback(() => {
    setBehavioralData({
      eyeContact: [],
      headPose: [],
      attention: [],
      confidence: [],
    })
  }, [])

  useEffect(() => {
    fetchInterviews()
  }, [fetchInterviews])

  const value = {
    interviews,
    currentInterview,
    currentQuestion,
    loading,
    error,
    behavioralData,
    fetchInterviews,
    createInterview,
    startInterview,
    getNextQuestion,
    submitAnswer,
    completeInterview,
    getInterviewReport,
    updateBehavioralData,
    resetBehavioralData,
    setCurrentInterview,
    setCurrentQuestion,
  }

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  )
}

export function useInterview() {
  const context = useContext(InterviewContext)
  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider')
  }
  return context
}