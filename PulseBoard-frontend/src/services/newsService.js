// src/services/newsService.js

import api from './api'

export const getNews = (params={}) =>
  api.get('/news/articles/', { params })