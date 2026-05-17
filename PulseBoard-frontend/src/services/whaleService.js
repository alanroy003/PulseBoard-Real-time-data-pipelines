// src/services/whaleService.js

import api from './api'

export const getWhales = (params={}) =>
  api.get('/whales/transactions/', { params })
