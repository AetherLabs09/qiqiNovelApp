import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || '')
  
  const login = (userData, tokenStr) => {
    user.value = userData
    token.value = tokenStr
    localStorage.setItem('token', tokenStr)
  }
  
  const logout = () => {
    user.value = null
    token.value = ''
    localStorage.removeItem('token')
  }
  
  return { user, token, login, logout }
})

export const useReaderStore = defineStore('reader', () => {
  const settings = ref({
    fontSize: 16,
    lineSpacing: 1.8,
    margin: 20,
    backgroundColor: '#ffffff',
    fontType: 'system',
    pageMode: 'click',
    nightMode: false,
    eyeCareMode: false
  })
  
  const currentChapter = ref(null)
  const currentNovel = ref(null)
  const readingProgress = ref({})
  
  const updateSettings = (newSettings) => {
    settings.value = { ...settings.value, ...newSettings }
    localStorage.setItem('readerSettings', JSON.stringify(settings.value))
  }
  
  const loadSettings = () => {
    const saved = localStorage.getItem('readerSettings')
    if (saved) {
      settings.value = JSON.parse(saved)
    }
  }
  
  const saveProgress = (novelId, chapterId) => {
    readingProgress.value[novelId] = chapterId
    localStorage.setItem('readingProgress', JSON.stringify(readingProgress.value))
  }
  
  const loadProgress = () => {
    const saved = localStorage.getItem('readingProgress')
    if (saved) {
      readingProgress.value = JSON.parse(saved)
    }
  }
  
  return { settings, currentChapter, currentNovel, readingProgress, 
           updateSettings, loadSettings, saveProgress, loadProgress }
})
