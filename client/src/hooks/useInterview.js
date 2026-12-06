import { useState, useCallback, useEffect, useRef } from 'react'
import { speechService } from '../services/speechService'
import { behavioralService } from '../services/behavioralService'
import { interviewService } from '../services/interviewService'

export function useInterviewSession(interviewId) {
  const [question, setQuestion] = useState(null)
  const [answer, setAnswer] = useState('')
  const [interimAnswer, setInterimAnswer] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)
  const [behavioralData, setBehavioralData] = useState({
    eyeContact: [],
    headPose: [],
    attention: [],
    confidence: [],
  })
  const [videoElement, setVideoElement] = useRef(null)
  const [animationFrame, setAnimationFrame] = useRef(null)
  const [startTime, setStartTime] = useRef(null)

  const initializeSession = useCallback(async () => {
    try {
      const data = await interviewService.getNextQuestion(interviewId)
      setQuestion(data)
      setStartTime(Date.now())
    } catch (err) {
      setError(err.message)
    }
  }, [interviewId])

  const startRecording = useCallback(() => {
    if (!speechService.isSpeechRecognitionSupported()) {
      setError('Speech recognition not supported in this browser')
      return
    }

    speechService.startListening({
      onResult: (final, interim) => {
        if (final) {
          setAnswer(prev => prev + ' ' + final)
        }
        setInterimAnswer(interim)
      },
      onError: (err) => {
        setError(`Speech recognition error: ${err}`)
        setIsRecording(false)
      },
      onEnd: () => {
        setIsRecording(false)
      },
    })
    setIsRecording(true)
    setError(null)
  }, [])

  const stopRecording = useCallback(() => {
    speechService.stopListening()
    setIsRecording(false)
  }, [])

  const submitAnswer = useCallback(async () => {
    if (!answer.trim() && !interimAnswer.trim()) {
      setError('Please provide an answer')
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      const finalAnswer = answer + (interimAnswer ? ' ' + interimAnswer : '')
      const result = await interviewService.submitAnswer(
        interviewId,
        question.id,
        finalAnswer.trim(),
        null
      )
      return result
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsProcessing(false)
    }
  }, [interviewId, question, answer, interimAnswer])

  const startBehavioralTracking = useCallback(async (videoRef) => {
    try {
      await behavioralService.initializeFaceLandmarker()
      videoElement.current = videoRef
      trackBehavior()
    } catch (err) {
      console.error('Failed to start behavioral tracking:', err)
    }
  }, [])

  const trackBehavior = useCallback(() => {
    if (!videoElement.current || videoElement.current.paused || videoElement.current.ended) {
      return
    }

    const timestamp = Date.now() - startTime.current
    const data = behavioralService.processFrame(videoElement.current, timestamp)

    if (data) {
      setBehavioralData(prev => ({
        eyeContact: [...prev.eyeContact, { timestamp, ...data.eyeContact }],
        headPose: [...prev.headPose, { timestamp, ...data.headPose }],
        attention: [...prev.attention, { timestamp, value: data.attention }],
        confidence: [...prev.confidence, { timestamp, value: data.confidence }],
      }))
    }

    const frame = requestAnimationFrame(trackBehavior)
    setAnimationFrame(frame)
  }, [])

  const stopBehavioralTracking = useCallback(() => {
    if (animationFrame.current) {
      cancelAnimationFrame(animationFrame.current)
    }
    behavioralService.cleanup()
  }, [])

  const nextQuestion = useCallback(async () => {
    setAnswer('')
    setInterimAnswer('')
    setError(null)
    try {
      const data = await interviewService.getNextQuestion(interviewId)
      setQuestion(data)
    } catch (err) {
      setError(err.message)
    }
  }, [interviewId])

  useEffect(() => {
    initializeSession()
    return () => {
      stopBehavioralTracking()
      speechService.abortListening()
    }
  }, [initializeSession, stopBehavioralTracking])

  return {
    question,
    answer: answer + (interimAnswer ? ' ' + interimAnswer : ''),
    isRecording,
    isProcessing,
    error,
    behavioralData,
    startRecording,
    stopRecording,
    submitAnswer,
    nextQuestion,
    startBehavioralTracking,
    stopBehavioralTracking,
    setAnswer,
  }
}