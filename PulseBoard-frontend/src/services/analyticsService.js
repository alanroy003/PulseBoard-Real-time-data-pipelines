// src/services/analyticsService.js
import api from './api'

export const getSentimentSummary = (coin) =>
  api.get('/analytics/sentiment/', { params: coin ? { coin } : {} })

export const getWhaleStats = (hours = 24) =>
  api.get('/analytics/whale-stats/', { params: { hours } })

export const getWhaleBySymbol = (hours = 24) =>
  api.get('/analytics/whale-by-symbol/', { params: { hours } })

export const getDailySummary = (params = {}) =>
  api.get('/analytics/summary/', { params })