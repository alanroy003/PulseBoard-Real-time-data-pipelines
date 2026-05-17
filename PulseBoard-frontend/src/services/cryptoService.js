// src/services/cryptoService.js
import api from './api'
export const getCryptoPrices = (coin, params={}) =>
  api.get('/crypto/prices/', { params: { coin, ...params } })