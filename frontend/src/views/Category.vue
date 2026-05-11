<template>
  <div class="category-page">
    <header class="page-header">
      <div class="header-content">
        <el-button @click="$router.back()" icon="ArrowLeft" class="back-btn"></el-button>
        <h1>{{ categoryName }}小说</h1>
      </div>
    </header>

    <div class="filter-bar">
      <el-select v-model="sortBy" placeholder="排序方式" class="sort-select">
        <el-option label="最新更新" value="updated"></el-option>
        <el-option label="最多阅读" value="views"></el-option>
        <el-option label="字数最多" value="words"></el-option>
      </el-select>
      <el-select v-model="status" placeholder="状态" class="status-select">
        <el-option label="全部" value="all"></el-option>
        <el-option label="连载中" value="serial"></el-option>
        <el-option label="已完结" value="completed"></el-option>
      </el-select>
    </div>

    <main class="category-content">
      <div class="novel-list">
        <div 
          v-for="novel in novels" 
          :key="novel.id" 
          class="novel-item"
          @click="$router.push(`/novel/${novel.id}`)"
        >
          <img :src="novel.cover" :alt="novel.title" class="novel-cover" />
          <div class="novel-info">
            <h3 class="novel-title">{{ novel.title }}</h3>
            <p class="novel-author">{{ novel.author }}</p>
            <p class="novel-desc">{{ novel.description }}</p>
            <div class="novel-meta">
              <span class="meta-item">{{ formatWords(novel.word_count) }}</span>
              <span class="meta-item">{{ novel.chapter_count }}章</span>
              <span class="meta-item" :class="novel.completed ? 'completed' : 'serial'">
                {{ novel.completed ? '已完结' : '连载中' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="loading" class="loading">
        <el-loading-spinner />
      </div>

      <div v-if="!loading && novels.length === 0" class="empty">
        <p>暂无该分类下的小说</p>
      </div>

      <el-pagination
        v-if="total > pageSize"
        :current-page="page"
        :page-size="pageSize"
        :total="total"
        @current-change="handlePageChange"
        layout="prev, pager, next"
        class="pagination"
      />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'

const route = { params: { name: '都市爽文' } }
try {
  const { useRoute } = await import('vue-router')
  const router = useRoute()
  route.params = router.params
} catch (e) {}

const categoryName = computed(() => route.params.name || '全部')
const novels = ref([])
const loading = ref(true)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const sortBy = ref('updated')
const status = ref('all')

const formatWords = (words) => {
  if (words >= 10000) {
    return (words / 10000).toFixed(1) + '万字'
  }
  return words.toString() + '字'
}

const loadNovels = async () => {
  loading.value = true
  let params = {
    category: categoryName.value,
    page: page.value,
    limit: pageSize.value
  }
  
  if (status.value !== 'all') {
    params.completed = status.value === 'completed' ? 1 : 0
  }
  
  const res = await axios.get('/api/novels', { params })
  novels.value = res.data.novels
  total.value = res.data.total
  loading.value = false
}

const handlePageChange = (newPage) => {
  page.value = newPage
  loadNovels()
}

onMounted(() => {
  loadNovels()
})
</script>

<style scoped>
.category-page {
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

.filter-bar {
  background: white;
  padding: 1rem 2rem;
  display: flex;
  gap: 1rem;
}

.sort-select, .status-select {
  width: 150px;
}

.category-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.novel-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.novel-item {
  display: flex;
  gap: 1rem;
  background: white;
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: box-shadow 0.3s;
}

.novel-item:hover {
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.novel-cover {
  width: 120px;
  height: 160px;
  object-fit: cover;
  border-radius: 8px;
}

.novel-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.novel-title {
  font-size: 1.2rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.novel-author {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.novel-desc {
  color: #999;
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  flex: 1;
}

.novel-meta {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
}

.meta-item {
  font-size: 0.8rem;
  color: #999;
}

.meta-item.completed {
  color: #52c41a;
}

.meta-item.serial {
  color: #1890ff;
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

.pagination {
  margin-top: 2rem;
  text-align: center;
}
</style>
