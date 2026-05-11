<template>
  <div class="bookmarks-page">
    <header class="page-header">
      <div class="header-content">
        <el-button @click="$router.back()" icon="ArrowLeft" class="back-btn"></el-button>
        <h1>我的书签</h1>
        <el-button 
          v-if="selectedBookmarks.length > 0" 
          type="danger" 
          @click="batchDelete"
          icon="Delete"
        >
          删除({{ selectedBookmarks.length }})
        </el-button>
      </div>
    </header>

    <main class="bookmarks-content">
      <div v-if="bookmarks.length > 0" class="bookmarks-list">
        <div 
          v-for="bookmark in bookmarks" 
          :key="bookmark.id"
          class="bookmark-item"
          :class="{ selected: selectedBookmarks.includes(bookmark.id) }"
          @click="handleBookmarkClick(bookmark)"
        >
          <el-checkbox 
            v-if="selectedBookmarks.length > 0"
            :checked="selectedBookmarks.includes(bookmark.id)"
            @change="toggleSelect(bookmark.id)"
          ></el-checkbox>
          <div class="bookmark-info">
            <h3>{{ bookmark.novel_title }}</h3>
            <p>{{ bookmark.chapter_title }}</p>
            <p v-if="bookmark.note" class="bookmark-note">{{ bookmark.note }}</p>
            <span class="bookmark-time">{{ formatTime(bookmark.created_at) }}</span>
          </div>
          <el-button 
            @click.stop="removeBookmark(bookmark.id)" 
            icon="Delete" 
            size="small"
            class="delete-btn"
          ></el-button>
        </div>
      </div>

      <div v-if="bookmarks.length === 0" class="empty-bookmarks">
        <p class="empty-icon">📑</p>
        <p>暂无书签</p>
        <el-button @click="$router.push('/')" type="primary">去阅读</el-button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()
const bookmarks = ref([])
const selectedBookmarks = ref([])

const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  return date.toLocaleString('zh-CN')
}

const loadBookmarks = async () => {
  if (!userStore.user) {
    return
  }
  const res = await axios.get(`/api/bookmarks/${userStore.user.userId}`)
  bookmarks.value = res.data
}

const handleBookmarkClick = (bookmark) => {
  if (selectedBookmarks.value.length > 0) {
    toggleSelect(bookmark.id)
    return
  }
  window.location.href = `/read/${bookmark.chapter_id}`
}

const toggleSelect = (bookmarkId) => {
  const index = selectedBookmarks.value.indexOf(bookmarkId)
  if (index > -1) {
    selectedBookmarks.value.splice(index, 1)
  } else {
    selectedBookmarks.value.push(bookmarkId)
  }
}

const removeBookmark = async (bookmarkId) => {
  await axios.delete('/api/bookmarks/remove', {
    headers: { Authorization: `Bearer ${userStore.token}` },
    data: { bookmarkId }
  })
  bookmarks.value = bookmarks.value.filter(b => b.id !== bookmarkId)
  alert('已删除')
}

const batchDelete = async () => {
  for (const id of selectedBookmarks.value) {
    await axios.delete('/api/bookmarks/remove', {
      headers: { Authorization: `Bearer ${userStore.token}` },
      data: { bookmarkId: id }
    })
  }
  bookmarks.value = bookmarks.value.filter(b => !selectedBookmarks.value.includes(b.id))
  selectedBookmarks.value = []
  alert('批量删除完成')
}

onMounted(() => {
  loadBookmarks()
})
</script>

<style scoped>
.bookmarks-page {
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
  justify-content: space-between;
}

.back-btn {
  font-size: 1.2rem;
}

.bookmarks-content {
  max-width: 600px;
  margin: 0 auto;
  padding: 1rem;
}

.bookmarks-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.bookmark-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: box-shadow 0.3s;
  border: 2px solid transparent;
}

.bookmark-item:hover {
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.bookmark-item.selected {
  border-color: #667eea;
}

.bookmark-info {
  flex: 1;
}

.bookmark-info h3 {
  font-size: 1rem;
  font-weight: bold;
  margin-bottom: 0.3rem;
}

.bookmark-info p {
  font-size: 0.9rem;
  color: #666;
}

.bookmark-note {
  color: #999;
  font-size: 0.85rem;
  font-style: italic;
}

.bookmark-time {
  font-size: 0.8rem;
  color: #999;
}

.delete-btn {
  color: #ff4d4f;
}

.empty-bookmarks {
  text-align: center;
  padding: 4rem;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-bookmarks p {
  color: #999;
  margin-bottom: 1rem;
}
</style>
