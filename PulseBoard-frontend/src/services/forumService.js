// src/services/forumService.js
import api from './api'

// ── Posts ──────────────────────────────────────────────
export const getPosts    = (params = {}) =>
  api.get('/forum/posts/', { params })

export const getPost     = (id) =>
  api.get(`/forum/posts/${id}/`)

export const createPost  = (data) =>
  api.post('/forum/posts/', data)

export const updatePost  = (id, data) =>
  api.patch(`/forum/posts/${id}/`, data)

export const deletePost  = (id) =>
  api.delete(`/forum/posts/${id}/`)

export const votePost    = (id, direction) =>
  api.post(`/forum/posts/${id}/vote/`, { direction })

// ── Replies ────────────────────────────────────────────
export const getReplies  = (postId) =>
  api.get(`/forum/posts/${postId}/replies/`)

export const createReply = (postId, data) =>
  api.post(`/forum/posts/${postId}/replies/`, data)

export const voteReply   = (postId, replyId, direction) =>
  api.post(`/forum/posts/${postId}/replies/${replyId}/vote/`, { direction })

export const acceptReply = (postId, replyId) =>
  api.post(`/forum/posts/${postId}/replies/${replyId}/accept/`)

// ── Tags ───────────────────────────────────────────────
export const getTags     = () =>
  api.get('/forum/tags/')