<template>
  <div class="home-page">
    <header class="header">
      <div class="header-content">
        <h1 class="logo">📚 七七小说</h1>
        <div class="search-box">
          <el-input 
            v-model="searchKeyword" 
            placeholder="搜索小说、作者..." 
            class="search-input"
            @keyup.enter="handleSearch"
          >
            <template #append>
              <el-button @click="handleSearch" icon="Search"></el-button>
            </template>
          </el-input>
        </div>
        <div class="header-actions">
          <el-button 
            v-if="!userStore.user" 
            @click="$router.push('/login')" 
            type="primary"
          >
            登录
          </el-button>
          <el-dropdown v-else>
            <span class="user-avatar">👤 {{ userStore.user.username }}</span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="$router.push('/bookshelf')">我的书架</el-dropdown-item>
                <el-dropdown-item @click="$router.push('/bookmarks')">我的书签</el-dropdown-item>
                <el-dropdown-item @click="$router.push('/settings')">阅读设置</el-dropdown-item>
                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>

    <nav class="category-nav">
      <div class="nav-scroll">
        <div 
          v-for="cat in categories" 
          :key="cat.id"
          class="nav-item"
          @click="$router.push(`/category/${cat.name}`)"
        >
          <span>{{ cat.icon }} {{ cat.name }}</span>
        </div>
      </div>
    </nav>

    <main class="main-content">
      <section class="banner-section">
        <div class="banner">
          <div class="banner-content">
            <h2>正版免费小说 · 畅读无忧</h2>
            <p>海量正版小说资源，智能推荐专属书单</p>
          </div>
        </div>
      </section>

      <section class="recommend-section">
        <div class="section-header">
          <h2>🔥 为你推荐</h2>
          <span class="more-link" @click="$router.push('/rankings/popular')">更多</span>
        </div>
        <div class="novel-grid">
          <div 
            v-for="novel in recommendations" 
            :key="novel.id" 
            class="novel-card"
            @click="$router.push(`/novel/${novel.id}`)"
          >
            <img :src="novel.cover" :alt="novel.title" class="novel-cover" />
            <div class="novel-info">
              <h3 class="novel-title">{{ novel.title }}</h3>
              <p class="novel-author">{{ novel.author }}</p>
              <p class="novel-desc">{{ novel.description }}</p>
              <span class="novel-tag">{{ novel.category }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="ranking-section">
        <div class="section-header">
          <h2>📊 人气榜单</h2>
          <el-tabs v-model="activeRanking" class="ranking-tabs">
            <el-tab-pane label="人气榜" name="popular">
              <div class="ranking-list">
                <div 
                  v-for="(novel, index) in popularNovels" 
                  :key="novel.id"
                  class="ranking-item"
                  @click="$router.push(`/novel/${novel.id}`)"
                >
                  <span class="rank-num" :class="{ top3: index < 3 }">{{ index + 1 }}</span>
                  <img :src="novel.cover" :alt="novel.title" class="ranking-cover" />
                  <div class="ranking-info">
                    <h4>{{ novel.title }}</h4>
                    <p>{{ novel.author }}</p>
                    <span class="views">{{ formatViews(novel.views) }}</span>
                  </div>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="新书榜" name="new">
              <div class="ranking-list">
                <div 
                  v-for="(novel, index) in newNovels" 
                  :key="novel.id"
                  class="ranking-item"
                  @click="$router.push(`/novel/${novel.id}`)"
                >
                  <span class="rank-num" :class="{ top3: index < 3 }">{{ index + 1 }}</span>
                  <img :src="novel.cover" :alt="novel.title" class="ranking-cover" />
                  <div class="ranking-info">
                    <h4>{{ novel.title }}</h4>
                    <p>{{ novel.author }}</p>
                    <span class="views">{{ formatViews(novel.views) }}</span>
                  </div>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="完本榜" name="completed">
              <div class="ranking-list">
                <div 
                  v-for="(novel, index) in completedNovels" 
                  :key="novel.id"
                  class="ranking-item"
                  @click="$router.push(`/novel/${novel.id}`)"
                >
                  <span class="rank-num" :class="{ top3: index < 3 }">{{ index + 1 }}</span>
                  <img :src="novel.cover" :alt="novel.title" class="ranking-cover" />
                  <div class="ranking-info">
                    <h4>{{ novel.title }}</h4>
                    <p>{{ novel.author }}</p>
                    <span class="views">{{ formatViews(novel.views) }}</span>
                  </div>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="飙升榜" name="rising">
              <div class="ranking-list">
                <div 
                  v-for="(novel, index) in risingNovels" 
                  :key="novel.id"
                  class="ranking-item"
                  @click="$router.push(`/novel/${novel.id}`)"
                >
                  <span class="rank-num" :class="{ top3: index < 3 }">{{ index + 1 }}</span>
                  <img :src="novel.cover" :alt="novel.title" class="ranking-cover" />
                  <div class="ranking-info">
                    <h4>{{ novel.title }}</h4>
                    <p>{{ novel.author }}</p>
                    <span class="views">周涨 {{ formatViews(novel.week_views) }}</span>
                  </div>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </section>

      <section class="free-section">
        <div class="section-header">
          <h2>🎁 免费专区</h2>
          <span class="more-link" @click="$router.push('/search?free=1')">更多</span>
        </div>
        <div class="novel-grid">
          <div 
            v-for="novel in freeNovels" 
            :key="novel.id" 
            class="novel-card"
            @click="$router.push(`/novel/${novel.id}`)"
          >
            <img :src="novel.cover" :alt="novel.title" class="novel-cover" />
            <div class="novel-info">
              <h3 class="novel-title">{{ novel.title }}</h3>
              <p class="novel-author">{{ novel.author }}</p>
              <span class="free-tag">免费</span>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="footer">
      <p>© 2024 七七小说 - 正版免费小说阅读平台</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()
const searchKeyword = ref('')
const categories = ref([])
const recommendations = ref([])
const popularNovels = ref([])
const newNovels = ref([])
const completedNovels = ref([])
const risingNovels = ref([])
const freeNovels = ref([])
const activeRanking = ref('popular')

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    window.location.href = `/search?keyword=${encodeURIComponent(searchKeyword.value)}`
  }
}

const handleLogout = () => {
  userStore.logout()
}

const formatViews = (views) => {
  if (views >= 10000) {
    return (views / 10000).toFixed(1) + '万'
  }
  return views.toString()
}

const loadCategories = async () => {
  const res = await axios.get('/api/categories')
  categories.value = res.data
}

const loadRecommendations = async () => {
  const userId = userStore.user?.userId || 0
  const res = await axios.get(`/api/recommendations/${userId}`)
  recommendations.value = res.data.slice(0, 6)
}

const loadRankings = async () => {
  const [popularRes, newRes, completedRes, risingRes] = await Promise.all([
    axios.get('/api/rankings/popular'),
    axios.get('/api/rankings/new'),
    axios.get('/api/rankings/completed'),
    axios.get('/api/rankings/rising')
  ])
  popularNovels.value = popularRes.data.slice(0, 5)
  newNovels.value = newRes.data.slice(0, 5)
  completedNovels.value = completedRes.data.slice(0, 5)
  risingNovels.value = risingRes.data.slice(0, 5)
}

const loadFreeNovels = async () => {
  const res = await axios.get('/api/novels?limit=6')
  freeNovels.value = res.data.novels
}

onMounted(() => {
  loadCategories()
  loadRecommendations()
  loadRankings()
  loadFreeNovels()
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header {
  background: rgba(255, 255, 255, 0.95);
  padding: 1rem 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 2rem;
}

.logo {
  font-size: 1.8rem;
  font-weight: bold;
  color: #667eea;
}

.search-box {
  flex: 1;
  max-width: 500px;
}

.search-input {
  width: 100%;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-avatar {
  cursor: pointer;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  background: #f0f0f0;
}

.category-nav {
  background: rgba(255, 255, 255, 0.9);
  padding: 0.5rem 0;
}

.nav-scroll {
  display: flex;
  overflow-x: auto;
  gap: 1rem;
  padding: 0 2rem;
  scrollbar-width: none;
}

.nav-scroll::-webkit-scrollbar {
  display: none;
}

.nav-item {
  padding: 0.5rem 1rem;
  white-space: nowrap;
  cursor: pointer;
  border-radius: 20px;
  transition: all 0.3s;
}

.nav-item:hover {
  background: #f0f0f0;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.banner-section {
  margin-bottom: 2rem;
}

.banner {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border-radius: 12px;
  padding: 3rem;
  color: white;
  text-align: center;
}

.banner-content h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  color: white;
}

.section-header h2 {
  font-size: 1.5rem;
}

.more-link {
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
}

.novel-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.novel-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.novel-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.novel-cover {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.novel-info {
  padding: 1rem;
}

.novel-title {
  font-size: 1.1rem;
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
  margin-bottom: 0.5rem;
}

.novel-tag {
  background: #f0f0f0;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
}

.free-tag {
  background: #52c41a;
  color: white;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
}

.ranking-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.ranking-section .section-header h2 {
  color: #333;
}

.ranking-tabs {
  width: 100%;
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;
}

.ranking-item:hover {
  background: #f5f5f5;
}

.rank-num {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border-radius: 50%;
  font-weight: bold;
}

.rank-num.top3 {
  background: linear-gradient(135deg, #ff6b6b, #ee5a24);
  color: white;
}

.ranking-cover {
  width: 40px;
  height: 50px;
  object-fit: cover;
  border-radius: 4px;
}

.ranking-info {
  flex: 1;
}

.ranking-info h4 {
  font-size: 1rem;
  margin-bottom: 0.2rem;
}

.ranking-info p {
  font-size: 0.85rem;
  color: #666;
}

.views {
  font-size: 0.8rem;
  color: #999;
}

.free-section {
  margin-bottom: 2rem;
}

.footer {
  text-align: center;
  padding: 2rem;
  color: rgba(255, 255, 255, 0.7);
}
</style>
