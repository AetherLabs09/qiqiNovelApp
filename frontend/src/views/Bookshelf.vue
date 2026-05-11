<template>
  <div class="bookshelf-page">
    <header class="page-header">
      <div class="header-content">
        <el-button @click="$router.back()" icon="ArrowLeft" class="back-btn"></el-button>
        <h1>我的书架</h1>
        <el-button 
          v-if="selectedBooks.length > 0" 
          type="danger" 
          @click="batchDelete"
          icon="Delete"
        >
          删除({{ selectedBooks.length }})
        </el-button>
      </div>
    </header>

    <div class="group-tabs">
      <el-tabs v-model="activeGroup" class="group-tabs-inner">
        <el-tab-pane label="全部" name="all">
          <div class="bookshelf-content">
            <div 
              v-for="book in filteredBooks" 
              :key="book.novel_id"
              class="book-item"
              :class="{ selected: selectedBooks.includes(book.novel_id) }"
              @click="handleBookClick(book)"
              @longpress="toggleSelect(book.novel_id)"
            >
              <img :src="book.cover" :alt="book.title" class="book-cover" />
              <div class="book-info">
                <h3 class="book-title">{{ book.title }}</h3>
                <p class="book-author">{{ book.author }}</p>
                <span class="book-progress">已读 {{ book.last_read_chapter }}/{{ book.chapter_count }}章</span>
              </div>
              <div class="book-actions">
                <el-checkbox 
                  v-if="selectedBooks.length > 0"
                  :checked="selectedBooks.includes(book.novel_id)"
                  @change="toggleSelect(book.novel_id)"
                ></el-checkbox>
                <el-dropdown>
                  <el-button icon="More" size="small" class="more-btn"></el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="moveToGroup(book, '追更')">移至追更</el-dropdown-item>
                      <el-dropdown-item @click="moveToGroup(book, '已完本')">移至已完本</el-dropdown-item>
                      <el-dropdown-item @click="moveToGroup(book, '待读')">移至待读</el-dropdown-item>
                      <el-dropdown-item @click="removeBook(book.novel_id)">删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="追更" name="追更">
          <div class="bookshelf-content">
            <div 
              v-for="book in getBooksByGroup('追更')" 
              :key="book.novel_id"
              class="book-item"
              @click="handleBookClick(book)"
            >
              <img :src="book.cover" :alt="book.title" class="book-cover" />
              <div class="book-info">
                <h3 class="book-title">{{ book.title }}</h3>
                <p class="book-author">{{ book.author }}</p>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="已完本" name="已完本">
          <div class="bookshelf-content">
            <div 
              v-for="book in getBooksByGroup('已完本')" 
              :key="book.novel_id"
              class="book-item"
              @click="handleBookClick(book)"
            >
              <img :src="book.cover" :alt="book.title" class="book-cover" />
              <div class="book-info">
                <h3 class="book-title">{{ book.title }}</h3>
                <p class="book-author">{{ book.author }}</p>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="待读" name="待读">
          <div class="bookshelf-content">
            <div 
              v-for="book in getBooksByGroup('待读')" 
              :key="book.novel_id"
              class="book-item"
              @click="handleBookClick(book)"
            >
              <img :src="book.cover" :alt="book.title" class="book-cover" />
              <div class="book-info">
                <h3 class="book-title">{{ book.title }}</h3>
                <p class="book-author">{{ book.author }}</p>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <div v-if="bookshelf.length === 0" class="empty-shelf">
      <p class="empty-icon">📚</p>
      <p>书架还是空的</p>
      <el-button @click="$router.push('/')" type="primary">去添加小说</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()
const bookshelf = ref([])
const activeGroup = ref('all')
const selectedBooks = ref([])

const filteredBooks = computed(() => {
  if (activeGroup.value === 'all') return bookshelf.value
  return bookshelf.value.filter(book => book.group_name === activeGroup.value)
})

const getBooksByGroup = (group) => {
  return bookshelf.value.filter(book => book.group_name === group)
}

const loadBookshelf = async () => {
  if (!userStore.user) {
    return
  }
  const res = await axios.get(`/api/bookshelf/${userStore.user.userId}`)
  bookshelf.value = res.data
}

const handleBookClick = (book) => {
  if (selectedBooks.value.length > 0) {
    toggleSelect(book.novel_id)
    return
  }
  window.location.href = `/novel/${book.novel_id}`
}

const toggleSelect = (novelId) => {
  const index = selectedBooks.value.indexOf(novelId)
  if (index > -1) {
    selectedBooks.value.splice(index, 1)
  } else {
    selectedBooks.value.push(novelId)
  }
}

const moveToGroup = async (book, group) => {
  await axios.put('/api/bookshelf/update', {
    novelId: book.novel_id,
    group
  }, {
    headers: { Authorization: `Bearer ${userStore.token}` }
  })
  book.group_name = group
  alert('已移动')
}

const removeBook = async (novelId) => {
  await axios.delete('/api/bookshelf/remove', {
    headers: { Authorization: `Bearer ${userStore.token}` },
    data: { novelId }
  })
  bookshelf.value = bookshelf.value.filter(book => book.novel_id !== novelId)
  alert('已删除')
}

const batchDelete = async () => {
  for (const novelId of selectedBooks.value) {
    await axios.delete('/api/bookshelf/remove', {
      headers: { Authorization: `Bearer ${userStore.token}` },
      data: { novelId }
    })
  }
  bookshelf.value = bookshelf.value.filter(book => !selectedBooks.value.includes(book.novel_id))
  selectedBooks.value = []
  alert('批量删除完成')
}

onMounted(() => {
  loadBookshelf()
})
</script>

<style scoped>
.bookshelf-page {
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

.group-tabs {
  padding: 1rem 2rem;
}

.group-tabs-inner {
  background: white;
  border-radius: 8px;
}

.bookshelf-content {
  padding: 1rem;
}

.book-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  cursor: pointer;
  transition: box-shadow 0.3s;
  border: 2px solid transparent;
}

.book-item:hover {
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.book-item.selected {
  border-color: #667eea;
}

.book-cover {
  width: 80px;
  height: 100px;
  object-fit: cover;
  border-radius: 4px;
}

.book-info {
  flex: 1;
}

.book-title {
  font-size: 1rem;
  font-weight: bold;
  margin-bottom: 0.3rem;
}

.book-author {
  font-size: 0.85rem;
  color: #666;
}

.book-progress {
  font-size: 0.8rem;
  color: #999;
}

.book-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.more-btn {
  background: transparent;
  border: none;
}

.empty-shelf {
  text-align: center;
  padding: 4rem;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-shelf p {
  color: #999;
  margin-bottom: 1rem;
}
</style>
