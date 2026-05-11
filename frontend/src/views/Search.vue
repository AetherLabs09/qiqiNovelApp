<template>
  <div class="search-page">
    <header class="search-header">
      <el-input 
        v-model="keyword" 
        placeholder="搜索小说、作者..." 
        class="search-input"
        @keyup.enter="handleSearch"
      >
        <template #prepend>
          <el-button @click="$router.back()" icon="ArrowLeft"></el-button>
        </template>
        <template #append>
          <el-button @click="handleSearch" icon="Search"></el-button>
        </template>
      </el-input>
    </header>

    <div class="filter-section">
      <el-select v-model="category" placeholder="分类" class="filter-select">
        <el-option label="全部" value=""></el-option>
        <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.name"></el-option>
      </el-select>
      <el-select v-model="sortBy" placeholder="排序" class="filter-select">
        <el-option label="综合" value="default"></el-option>
        <el-option label="最新" value="newest"></el-option>
        <el-option label="最热" value="hottest"></el-option>
        <el-option label="字数多" value="words"></el-option>
      </el-select>
    </div>

    <main class="search-content">
      <div v-if="results.length > 0" class="results-list">
        <div 
          v-for="novel in results" 
          :key="novel.id"
          class="result-item"
          @click="$router.push(`/novel/${novel.id}`)"
        >
          <img :src="novel.cover" :alt="novel.title" class="result-cover" />
          <div class="result-info">
            <h3 class="result-title">{{ novel.title }}</h3>
            <p class="result-author">{{ novel.author }}</p>
            <p class="result-desc">{{ novel.description }}</p>
            <div class="result-meta">
              <span>{{ novel.category }}</span>
              <span>{{ formatWords(novel.word_count) }}</span>
              <span>{{ novel.chapter_count }}章</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="loading" class="loading">
        <el-loading-spinner />
      </div>

      <div v-if="!loading && results.length === 0 && keyword" class="no-results">
        <p>未找到相关小说</p>
        <p class="suggest">试试其他关键词？</p>
      </div>

      <div v-if="!loading && results.length === 0 && !keyword" class="hot-searches">
        <h3>热门搜索</h3>
        <div class="hot-tags">
          <span 
            v-for="tag in hotTags" 
            :key="tag"
            class="hot-tag"
            @click="searchTag(tag)"
          >
            {{ tag }}
          </span>
        </div>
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
import { ref, onMounted } from 'vue'
import axios from 'axios'

const keyword = ref('')
const category = ref('')
const sortBy = ref('default')
const results = ref([])
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const categories = ref([])

const hotTags = [
  '都市爽文', '言情穿越', '玄幻修仙', '武侠世界', '悬疑灵异',
  '历史古代', '青春校园', '科幻未来', '鬼吹灯', '三体'
]

const formatWords = (words) => {
  if (words >= 10000) {
    return (words / 10000).toFixed(1) + '万字'
  }
  return words.toString() + '字'
}

const loadCategories = async () => {
  const res = await axios.get('/api/categories')
  categories.value = res.data
}

const handleSearch = async () => {
  page.value = 1
  await search()
}

const search = async () => {
  loading.value = true
  const params = {
    keyword: keyword.value,
    category: category.value,
    page: page.value,
    limit: pageSize.value
  }
  const res = await axios.get('/api/novels', { params })
  results.value = res.data.novels
  total.value = res.data.total
  loading.value = false
}

const handlePageChange = (newPage) => {
  page.value = newPage
  search()
}

const searchTag = (tag) => {
  keyword.value = tag
  handleSearch()
}

onMounted(() => {
  loadCategories()
  
  const urlParams = new URLSearchParams(window.location.search)
  const urlKeyword = urlParams.get('keyword')
  if (urlKeyword) {
    keyword.value = urlKeyword
    handleSearch()
  }
})
</script>

<style scoped>
.search-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.search-header {
  background: white;
  padding: 1rem 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.search-input {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  display: block;
}

.filter-section {
  background: white;
  padding: 1rem 2rem;
  display: flex;
  gap: 1rem;
}

.filter-select {
  width: 150px;
}

.search-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.results-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.result-item {
  display: flex;
  gap: 1rem;
  background: white;
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: box-shadow 0.3s;
}

.result-item:hover {
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.result-cover {
  width: 120px;
  height: 160px;
  object-fit: cover;
  border-radius: 8px;
}

.result-info {
  flex: 1;
}

.result-title {
  font-size: 1.2rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.result-author {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.result-desc {
  color: #999;
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  margin-bottom: 0.5rem;
}

.result-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.85rem;
  color: #999;
}

.loading {
  text-align: center;
  padding: 2rem;
}

.no-results {
  text-align: center;
  padding: 4rem;
  color: #999;
}

.suggest {
  margin-top: 0.5rem;
  font-size: 0.9rem;
}

.hot-searches {
  padding: 2rem;
}

.hot-searches h3 {
  margin-bottom: 1rem;
}

.hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.hot-tag {
  padding: 0.5rem 1rem;
  background: white;
  border-radius: 20px;
  cursor: pointer;
  transition: background 0.3s;
}

.hot-tag:hover {
  background: #f0f0f0;
}

.pagination {
  margin-top: 2rem;
  text-align: center;
}
</style>
