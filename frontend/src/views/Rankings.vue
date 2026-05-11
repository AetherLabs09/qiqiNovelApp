<template>
  <div class="rankings-page">
    <header class="page-header">
      <div class="header-content">
        <el-button @click="$router.back()" icon="ArrowLeft" class="back-btn"></el-button>
        <h1>小说榜单</h1>
      </div>
    </header>

    <div class="ranking-tabs">
      <el-tabs v-model="activeTab" class="tabs-inner">
        <el-tab-pane label="人气榜" name="popular">
          <div class="ranking-content">
            <div 
              v-for="(novel, index) in rankings.popular" 
              :key="novel.id"
              class="ranking-item"
              @click="$router.push(`/novel/${novel.id}`)"
            >
              <span class="rank-badge" :class="getRankClass(index)">{{ index + 1 }}</span>
              <img :src="novel.cover" :alt="novel.title" class="ranking-cover" />
              <div class="ranking-info">
                <h3>{{ novel.title }}</h3>
                <p>{{ novel.author }}</p>
                <div class="ranking-meta">
                  <span>{{ formatWords(novel.word_count) }}</span>
                  <span>{{ formatViews(novel.views) }}阅读</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="新书榜" name="new">
          <div class="ranking-content">
            <div 
              v-for="(novel, index) in rankings.new" 
              :key="novel.id"
              class="ranking-item"
              @click="$router.push(`/novel/${novel.id}`)"
            >
              <span class="rank-badge" :class="getRankClass(index)">{{ index + 1 }}</span>
              <img :src="novel.cover" :alt="novel.title" class="ranking-cover" />
              <div class="ranking-info">
                <h3>{{ novel.title }}</h3>
                <p>{{ novel.author }}</p>
                <div class="ranking-meta">
                  <span>{{ formatWords(novel.word_count) }}</span>
                  <span>{{ formatViews(novel.views) }}阅读</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="完本榜" name="completed">
          <div class="ranking-content">
            <div 
              v-for="(novel, index) in rankings.completed" 
              :key="novel.id"
              class="ranking-item"
              @click="$router.push(`/novel/${novel.id}`)"
            >
              <span class="rank-badge" :class="getRankClass(index)">{{ index + 1 }}</span>
              <img :src="novel.cover" :alt="novel.title" class="ranking-cover" />
              <div class="ranking-info">
                <h3>{{ novel.title }}</h3>
                <p>{{ novel.author }}</p>
                <div class="ranking-meta">
                  <span>{{ formatWords(novel.word_count) }}</span>
                  <span>{{ formatViews(novel.views) }}阅读</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="飙升榜" name="rising">
          <div class="ranking-content">
            <div 
              v-for="(novel, index) in rankings.rising" 
              :key="novel.id"
              class="ranking-item"
              @click="$router.push(`/novel/${novel.id}`)"
            >
              <span class="rank-badge" :class="getRankClass(index)">{{ index + 1 }}</span>
              <img :src="novel.cover" :alt="novel.title" class="ranking-cover" />
              <div class="ranking-info">
                <h3>{{ novel.title }}</h3>
                <p>{{ novel.author }}</p>
                <div class="ranking-meta">
                  <span>{{ formatWords(novel.word_count) }}</span>
                  <span>周涨 {{ formatViews(novel.week_views) }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const route = { params: { type: 'popular' } }
try {
  const { useRoute } = await import('vue-router')
  const router = useRoute()
  route.params = router.params
} catch (e) {}

const activeTab = ref(route.params.type || 'popular')
const rankings = ref({
  popular: [],
  new: [],
  completed: [],
  rising: []
})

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

const getRankClass = (index) => {
  if (index === 0) return 'gold'
  if (index === 1) return 'silver'
  if (index === 2) return 'bronze'
  return ''
}

const loadRankings = async () => {
  const [popularRes, newRes, completedRes, risingRes] = await Promise.all([
    axios.get('/api/rankings/popular'),
    axios.get('/api/rankings/new'),
    axios.get('/api/rankings/completed'),
    axios.get('/api/rankings/rising')
  ])
  rankings.value = {
    popular: popularRes.data,
    new: newRes.data,
    completed: completedRes.data,
    rising: risingRes.data
  }
}

onMounted(() => {
  loadRankings()
})
</script>

<style scoped>
.rankings-page {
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

.ranking-tabs {
  padding: 1rem;
}

.tabs-inner {
  background: white;
  border-radius: 8px;
}

.ranking-content {
  padding: 1rem;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  cursor: pointer;
  transition: box-shadow 0.3s;
}

.ranking-item:hover {
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.rank-badge {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border-radius: 50%;
  font-weight: bold;
  font-size: 1.1rem;
}

.rank-badge.gold {
  background: linear-gradient(135deg, #ffd700, #ffb700);
  color: white;
}

.rank-badge.silver {
  background: linear-gradient(135deg, #c0c0c0, #a0a0a0);
  color: white;
}

.rank-badge.bronze {
  background: linear-gradient(135deg, #cd7f32, #b87333);
  color: white;
}

.ranking-cover {
  width: 80px;
  height: 100px;
  object-fit: cover;
  border-radius: 4px;
}

.ranking-info {
  flex: 1;
}

.ranking-info h3 {
  font-size: 1.1rem;
  font-weight: bold;
  margin-bottom: 0.3rem;
}

.ranking-info p {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.ranking-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.85rem;
  color: #999;
}
</style>
