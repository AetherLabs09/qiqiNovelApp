<template>
  <div class="novel-detail-page">
    <header class="page-header">
      <div class="header-content">
        <el-button @click="$router.back()" icon="ArrowLeft" class="back-btn"></el-button>
        <span class="header-title">小说详情</span>
      </div>
    </header>

    <main class="detail-content" v-if="novel">
      <div class="novel-header">
        <img :src="novel.cover" :alt="novel.title" class="novel-cover" />
        <div class="novel-info">
          <h1 class="novel-title">{{ novel.title }}</h1>
          <p class="novel-author">{{ novel.author }}</p>
          <div class="novel-tags">
            <span class="tag">{{ novel.category }}</span>
            <span class="tag" :class="novel.completed ? 'completed' : 'serial'">
              {{ novel.completed ? '已完结' : '连载中' }}
            </span>
          </div>
          <div class="novel-stats">
            <span>{{ formatWords(novel.word_count) }}</span>
            <span>{{ novel.chapter_count }}章</span>
            <span>{{ formatViews(novel.views) }}阅读</span>
          </div>
        </div>
      </div>

      <div class="novel-desc">
        <h3>简介</h3>
        <p>{{ novel.description }}</p>
      </div>

      <div class="action-buttons">
        <el-button 
          v-if="hasInShelf" 
          type="warning" 
          @click="removeFromShelf"
          icon="Minus"
        >
          移出书架
        </el-button>
        <el-button 
          v-else 
          type="primary" 
          @click="addToShelf"
          icon="Plus"
        >
          加入书架
        </el-button>
        <el-button 
          type="success" 
          @click="startReading"
          icon="BookOpen"
        >
          开始阅读
        </el-button>
        <el-button 
          type="info" 
          @click="toggleListenMode"
          :icon="isListening ? 'Volume2' : 'VolumeX'"
        >
          {{ isListening ? '停止听书' : 'AI听书' }}
        </el-button>
      </div>

      <div class="chapters-section">
        <h3>章节列表</h3>
        <div class="chapter-list">
          <div 
            v-for="chapter in chapters" 
            :key="chapter.id"
            class="chapter-item"
            :class="{ active: chapter.id === currentChapterId }"
            @click="readChapter(chapter.id)"
          >
            <span class="chapter-number">{{ chapter.chapter_number }}</span>
            <span class="chapter-title">{{ chapter.title }}</span>
          </div>
        </div>

        <el-pagination
          v-if="chapters.length > 50"
          :current-page="chapterPage"
          :page-size="50"
          :total="chapters.length"
          @current-change="handleChapterPageChange"
          layout="prev, pager, next"
          class="chapter-pagination"
        />
      </div>
    </main>

    <div v-if="loading" class="loading">
      <el-loading-spinner />
    </div>

    <div v-if="!loading && !novel" class="empty">
      <p>小说不存在</p>
    </div>

    <div v-if="isListening" class="audio-player">
      <div class="player-content">
        <span class="playing-text">🎵 正在播放：{{ currentChapterTitle }}</span>
        <div class="player-controls">
          <el-button @click="adjustSpeed(-0.25)" size="small">-</el-button>
          <span>{{ playbackSpeed }}x</span>
          <el-button @click="adjustSpeed(0.25)" size="small">+</el-button>
          <el-button @click="togglePlayback" :icon="isPlaying ? 'Pause' : 'Play'" size="small"></el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { useUserStore } from '../stores/user'

const route = { params: { id: 1 } }
try {
  const { useRoute } = await import('vue-router')
  const router = useRoute()
  route.params = router.params
} catch (e) {}

const userStore = useUserStore()
const novel = ref(null)
const chapters = ref([])
const loading = ref(true)
const hasInShelf = ref(false)
const currentChapterId = ref(null)
const chapterPage = ref(1)

const isListening = ref(false)
const isPlaying = ref(true)
const playbackSpeed = ref(1)
const currentChapterTitle = ref('')

const formatWords = (words) => {
  if (words >= 10000) {
    return (words / 10000).toFixed(1) + '万字'
  }
  return words.toString() + '字'
}

const formatViews = (views) => {
  if (views >= 10000) {
    return (views / 10000).toFixed(1) + '万'
  }
  return views.toString()
}

const loadNovel = async () => {
  loading.value = true
  const res = await axios.get(`/api/novels/${route.params.id}`)
  novel.value = res.data
  chapters.value = res.data.chapters || []
  loading.value = false
  
  if (userStore.user) {
    const shelfRes = await axios.get(`/api/bookshelf/${userStore.user.userId}`)
    hasInShelf.value = shelfRes.data.some(item => item.novel_id === parseInt(route.params.id))
  }
}

const addToShelf = async () => {
  if (!userStore.user) {
    return $router.push('/login')
  }
  await axios.post('/api/bookshelf/add', { 
    novelId: route.params.id,
    group: '追更'
  }, {
    headers: { Authorization: `Bearer ${userStore.token}` }
  })
  hasInShelf.value = true
  alert('已加入书架')
}

const removeFromShelf = async () => {
  await axios.delete('/api/bookshelf/remove', {
    headers: { Authorization: `Bearer ${userStore.token}` },
    data: { novelId: route.params.id }
  })
  hasInShelf.value = false
  alert('已移出书架')
}

const startReading = () => {
  const firstChapter = chapters.value[0]
  if (firstChapter) {
    currentChapterId.value = firstChapter.id
    window.location.href = `/read/${firstChapter.id}`
  }
}

const readChapter = (chapterId) => {
  currentChapterId.value = chapterId
  window.location.href = `/read/${chapterId}`
}

const handleChapterPageChange = (newPage) => {
  chapterPage.value = newPage
}

const toggleListenMode = () => {
  isListening.value = !isListening.value
  if (isListening.value && chapters.value.length > 0) {
    currentChapterTitle.value = chapters.value[0].title
  }
}

const togglePlayback = () => {
  isPlaying.value = !isPlaying.value
}

const adjustSpeed = (delta) => {
  playbackSpeed.value = Math.max(0.75, Math.min(2, playbackSpeed.value + delta))
}

onMounted(() => {
  loadNovel()
})
</script>

<style scoped>
.novel-detail-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.page-header {
  background: white;
  padding: 1rem 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.header-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.back-btn {
  font-size: 1.2rem;
}

.header-title {
  font-size: 1.2rem;
  font-weight: bold;
}

.detail-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.novel-header {
  display: flex;
  gap: 2rem;
  background: white;
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 1rem;
}

.novel-cover {
  width: 200px;
  height: 280px;
  object-fit: cover;
  border-radius: 8px;
}

.novel-info {
  flex: 1;
}

.novel-title {
  font-size: 1.8rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.novel-author {
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 1rem;
}

.novel-tags {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.tag {
  padding: 0.3rem 0.8rem;
  border-radius: 4px;
  background: #f0f0f0;
  font-size: 0.9rem;
}

.tag.completed {
  background: #d9f7be;
  color: #389e0d;
}

.tag.serial {
  background: #e6f7ff;
  color: #1890ff;
}

.novel-stats {
  display: flex;
  gap: 1.5rem;
  color: #999;
  font-size: 0.9rem;
}

.novel-desc {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 1rem;
}

.novel-desc h3 {
  margin-bottom: 0.5rem;
}

.novel-desc p {
  color: #666;
  line-height: 1.8;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.chapters-section {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
}

.chapters-section h3 {
  margin-bottom: 1rem;
}

.chapter-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
}

.chapter-item {
  display: flex;
  gap: 0.5rem;
  padding: 0.5rem;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.3s;
}

.chapter-item:hover {
  background: #f5f5f5;
}

.chapter-item.active {
  background: #e6f7ff;
}

.chapter-number {
  color: #999;
  font-size: 0.9rem;
}

.chapter-title {
  flex: 1;
  font-size: 0.9rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chapter-pagination {
  margin-top: 1rem;
  text-align: center;
}

.loading {
  text-align: center;
  padding: 2rem;
}

.empty {
  text-align: center;
  padding: 2rem;
  color: #999;
}

.audio-player {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 1rem;
  color: white;
}

.player-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 800px;
  margin: 0 auto;
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}
</style>
