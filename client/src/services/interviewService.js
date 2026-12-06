import { api } from './api'

export const interviewService = {
  async getInterviews() {
    const response = await api.get('/interviews')
    return response.data
  },

  async getInterview(id) {
    const response = await api.get(`/interviews/${id}`)
    return response.data
  },

  async createInterview(type, difficulty, role) {
    const response = await api.post('/interviews', { type, difficulty, role })
    return response.data
  },

  async startInterview(id) {
    const response = await api.post(`/interviews/${id}/start`)
    return response.data
  },

  async getNextQuestion(interviewId) {
    const response = await api.get(`/interviews/${interviewId}/next-question`)
    return response.data
  },

  async submitAnswer(interviewId, questionId, answer, audioBlob) {
    const formData = new FormData()
    formData.append('answer', answer)
    if (audioBlob) {
      formData.append('audio', audioBlob)
    }
    const response = await api.post(`/interviews/${interviewId}/questions/${questionId}/answer`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  async completeInterview(id) {
    const response = await api.post(`/interviews/${id}/complete`)
    return response.data
  },

  async getReport(id) {
    const response = await api.get(`/interviews/${id}/report`)
    return response.data
  },

  async deleteInterview(id) {
    const response = await api.delete(`/interviews/${id}`)
    return response.data
  },

  async getInterviewTypes() {
    const response = await api.get('/interviews/types')
    return response.data
  },
}