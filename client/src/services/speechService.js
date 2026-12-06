let recognition = null
let isListening = false
let onResultCallback = null
let onErrorCallback = null
let onEndCallback = null

export function initializeSpeechRecognition(lang = 'en-US') {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    throw new Error('Speech recognition not supported in this browser')
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  recognition = new SpeechRecognition()
  recognition.continuous = true
  recognition.interimResults = true
  recognition.lang = lang
  recognition.maxAlternatives = 1

  recognition.onresult = (event) => {
    let finalTranscript = ''
    let interimTranscript = ''

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript
      if (event.results[i].isFinal) {
        finalTranscript += transcript
      } else {
        interimTranscript += transcript
      }
    }

    if (onResultCallback) {
      onResultCallback(finalTranscript, interimTranscript)
    }
  }

  recognition.onerror = (event) => {
    console.error('Speech recognition error:', event.error)
    if (onErrorCallback) {
      onErrorCallback(event.error)
    }
  }

  recognition.onend = () => {
    isListening = false
    if (onEndCallback) {
      onEndCallback()
    }
  }

  return recognition
}

export function startListening(options = {}) {
  if (!recognition) {
    initializeSpeechRecognition(options.lang)
  }

  if (options.onResult) onResultCallback = options.onResult
  if (options.onError) onErrorCallback = options.onError
  if (options.onEnd) onEndCallback = options.onEnd

  if (!isListening) {
    isListening = true
    recognition.start()
  }

  return recognition
}

export function stopListening() {
  if (recognition && isListening) {
    recognition.stop()
    isListening = false
  }
}

export function abortListening() {
  if (recognition) {
    recognition.abort()
    isListening = false
  }
}

export function isSpeechRecognitionSupported() {
  return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
}

export function getListeningState() {
  return isListening
}