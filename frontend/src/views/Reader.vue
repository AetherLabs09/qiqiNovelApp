<template>
  <div 
    class="reader-page" 
    :style="readerStyle"
    @click="handleClick"
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
  >
    <div class="reader-header" :class="{ hidden: !showHeader }">
      <div class="header-left">
        <el-button @click="goBack" icon="ArrowLeft" class="back-btn"></el-button>
        <span class="chapter-title">{{ chapter?.title }}</span>
      </div>
      <div class="header-right">
        <el-button @click="showToc = true" icon="List" class="toc-btn"></el-button>
        <el-button @click="showSettings = true" icon="Settings" class="settings-btn"></el-button>
      </div>
    </div>

    <div class="reading-area">
      <div class="chapter-content" v-html="formattedContent"></div>
    </div>

    <div class="reader-footer" :class="{ hidden: !showHeader }">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progress + '%' }"></div>
      </div>
      <div class="footer-info">
        <span>{{ currentChapterIndex + 1 }}/{{ totalChapters }}</span>
        <span>{{ progress.toFixed(1) }}%</span>
      </div>
    </div>

    <div class="tap-hint" :class="{ hidden: showHeader }">
      <span>点击中间显示菜单</span>
    </div>

    <el-drawer title="章节列表" :visible.sync="showToc" direction="rtl">
      <div class="toc-list">
        <div 
          v-for="(ch, index) in novelChapters" 
          :key="ch.id"
          class="toc-item"
          :class="{ active: ch.id === chapter?.id }"
          @click="goToChapter(ch.id)"
        >
          <span class="toc-number">{{ index + 1 }}</span>
          <span class="toc-title">{{ ch.title }}</span>
        </div>
      </div>
    </el-drawer>

    <el-drawer title="阅读设置" :visible.sync="showSettings" direction="rtl">
      <div class="settings-panel">
        <div class="setting-section">
          <h4>字体大小</h4>
          <el-slider 
            v-model="readerStore.settings.fontSize" 
            :min="12" 
            :max="28" 
            @change="saveSettings"
          />
          <span class="font-size-value">{{ readerStore.settings.fontSize }}px</span>
        </div>

        <div class="setting-section">
          <h4>行间距</h4>
          <el-slider 
            v-model="readerStore.settings.lineSpacing" 
            :min="1.2" 
            :max="2.5" 
            :step="0.1"
            @change="saveSettings"
          />
          <span>{{ readerStore.settings.lineSpacing }}x</span>
        </div>

        <div class="setting-section">
          <h4>页边距</h4>
          <el-slider 
            v-model="readerStore.settings.margin" 
            :min="10" 
            :max="50" 
            @change="saveSettings"
          />
          <span>{{ readerStore.settings.margin }}px</span>
        </div>

        <div class="setting-section">
          <h4>背景颜色</h4>
          <div class="color-options">
            <div 
              v-for="color in backgroundColors" 
              :key="color.value"
              class="color-option"
              :style="{ backgroundColor: color.value }"
              :class="{ active: readerStore.settings.backgroundColor === color.value }"
              @click="changeBackgroundColor(color.value)"
            ></div>
          </div>
        </div>

        <div class="setting-section">
          <h4>翻页方式</h4>
          <div class="mode-options">
            <el-button 
              :type="readerStore.settings.pageMode === 'click' ? 'primary' : 'default'"
              @click="changePageMode('click')"
            >
              点击翻页
            </el-button>
            <el-button 
              :type="readerStore.settings.pageMode === 'swipe' ? 'primary' : 'default'"
              @click="changePageMode('swipe')"
            >
              滑动翻页
            </el-button>
          </div>
        </div>

        <div class="setting-section">
          <h4>护眼模式</h4>
          <el-switch 
            v-model="readerStore.settings.eyeCareMode" 
            @change="saveSettings"
          />
        </div>

        <div class="setting-section">
          <h4>夜间模式</h4>
          <el-switch 
            v-model="readerStore.settings.nightMode" 
            @change="saveSettings"
          />
        </div>
      </div>
    </el-drawer>

    <div class="note-panel" :class="{ visible: showNotePanel }">
      <textarea 
        v-model="noteContent" 
        placeholder="添加批注..."
        class="note-input"
        @blur="saveNote"
      ></textarea>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import { useReaderStore } from '../stores/user'

const route = { params: { chapterId: 1 } }
try {
  const { useRoute } = await import('vue-router')
  const router = useRoute()
  route.params = router.params
} catch (e) {}

const readerStore = useReaderStore()
const chapter = ref(null)
const novelChapters = ref([])
const showHeader = ref(true)
const showToc = ref(false)
const showSettings = ref(false)
const showNotePanel = ref(false)
const noteContent = ref('')
const currentChapterIndex = ref(0)
const totalChapters = ref(0)

const touchStartX = ref(0)
const touchEndX = ref(0)

const backgroundColors = [
  { value: '#ffffff', name: '纯白' },
  { value: '#f5f5dc', name: '浅黄' },
  { value: '#e8e8e8', name: '浅灰' },
  { value: '#d4d4d4', name: '深灰' },
  { value: '#cde8ca', name: '护眼绿' },
  { value: '#2c2c2c', name: '夜间' }
]

const formattedContent = computed(() => {
  if (!chapter.value) return ''
  return chapter.value.content.replace(/\n/g, '<br/><br/>')
})

const progress = computed(() => {
  if (totalChapters.value === 0) return 0
  return ((currentChapterIndex.value + 1) / totalChapters.value) * 100
})

const readerStyle = computed(() => {
  const settings = readerStore.settings
  const bgColor = settings.nightMode ? '#1a1a1a' : settings.backgroundColor
  const textColor = settings.nightMode ? '#e0e0e0' : '#333'
  
  return {
    backgroundColor: bgColor,
    '--font-size': settings.fontSize + 'px',
    '--line-height': settings.lineSpacing,
    '--padding-horizontal': settings.margin + 'px',
    '--text-color': textColor,
    fontFamily: settings.fontType === 'system' ? '-apple-system, BlinkMacSystemFont, sans-serif' : 'Georgia, serif'
  }
})

const loadChapter = async () => {
  const res = await axios.get(`/api/chapters/${route.params.chapterId}`)
  chapter.value = res.data
  
  const novelId = res.data.novel_id
  const novelRes = await axios.get(`/api/novels/${novelId}`)
  novelChapters.value = novelRes.data.chapters || []
  totalChapters.value = novelChapters.value.length
  currentChapterIndex.value = novelChapters.value.findIndex(ch => ch.id === parseInt(route.params.chapterId))
}

const goBack = () => {
  window.history.back()
}

const handleClick = (e) => {
  if (readerStore.settings.pageMode !== 'click') {
    showHeader.value = !showHeader.value
    return
  }
  
  const rect = e.currentTarget.getBoundingClientRect()
  const clickX = e.clientX - rect.left
  const halfWidth = rect.width / 2
  
  if (clickX < halfWidth - 50) {
    prevChapter()
  } else if (clickX > halfWidth + 50) {
    nextChapter()
  } else {
    showHeader.value = !showHeader.value
  }
}

const handleTouchStart = (e) => {
  touchStartX.value = e.touches[0].clientX
}

const handleTouchEnd = (e) => {
  touchEndX.value = e.changedTouches[0].clientX
  const diff = touchStartX.value - touchEndX.value
  
  if (readerStore.settings.pageMode === 'swipe') {
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextChapter()
      } else {
        prevChapter()
      }
    }
  }
}

const prevChapter = () => {
  if (currentChapterIndex.value > 0) {
    const prevCh = novelChapters.value[currentChapterIndex.value - 1]
    goToChapter(prevCh.id)
  }
}

const nextChapter = () => {
  if (currentChapterIndex.value < totalChapters.value - 1) {
    const nextCh = novelChapters.value[currentChapterIndex.value + 1]
    goToChapter(nextCh.id)
  }
}

const goToChapter = (chapterId) => {
  window.location.href = `/read/${chapterId}`
}

const saveSettings = () => {
  readerStore.updateSettings(readerStore.settings)
}

const changeBackgroundColor = (color) => {
  readerStore.settings.backgroundColor = color
  readerStore.settings.nightMode = color === '#2c2c2c' || color === '#1a1a1a'
  saveSettings()
}

const changePageMode = (mode) => {
  readerStore.settings.pageMode = mode
  saveSettings()
}

const saveNote = () => {
  if (noteContent.value.trim()) {
    alert('批注已保存')
  }
  showNotePanel.value = false
}

onMounted(() => {
  loadChapter()
  readerStore.loadSettings()
  
  setTimeout(() => {
    showHeader.value = false
  }, 3000)
})
</script>

<style scoped>
.reader-page {
  min-height: 100vh;
  padding-top: 60px;
  padding-bottom: 80px;
  color: var(--text-color, #333);
  font-size: var(--font-size, 16px);
  line-height: var(--line-height, 1.8);
  padding-left: var(--padding-horizontal, 20px);
  padding-right: var(--padding-horizontal, 20px);
}

.reader-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  z-index: 100;
  transition: opacity 0.3s;
}

.reader-header.hidden {
  opacity: 0;
  pointer-events: none;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.chapter-title {
  font-size: 1rem;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.back-btn, .toc-btn, .settings-btn {
  color: white;
}

.reading-area {
  max-width: 600px;
  margin: 0 auto;
}

.chapter-content {
  padding: 1rem 0;
}

.chapter-content p {
  margin-bottom: 1em;
  text-indent: 2em;
}

.reader-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1rem 1.5rem;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  z-index: 100;
  transition: opacity 0.3s;
}

.reader-footer.hidden {
  opacity: 0;
  pointer-events: none;
}

.progress-bar {
  height: 4px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
  margin-bottom: 0.5rem;
}

.progress-fill {
  height: 100%;
  background: #667eea;
  border-radius: 2px;
  transition: width 0.3s;
}

.footer-info {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
}

.tap-hint {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.85rem;
  transition: opacity 0.3s;
}

.tap-hint.hidden {
  opacity: 0;
}

.toc-list {
  max-height: 60vh;
  overflow-y: auto;
}

.toc-item {
  display: flex;
  gap: 0.5rem;
  padding: 0.7rem;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.3s;
}

.toc-item:hover {
  background: #f5f5f5;
}

.toc-item.active {
  background: #e6f7ff;
}

.toc-number {
  color: #999;
  font-size: 0.9rem;
}

.toc-title {
  flex: 1;
  font-size: 0.9rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.settings-panel {
  padding: 1rem;
}

.setting-section {
  margin-bottom: 1.5rem;
}

.setting-section h4 {
  margin-bottom: 0.5rem;
  font-weight: normal;
}

.font-size-value {
  display: block;
  text-align: right;
  margin-top: 0.3rem;
  font-size: 0.9rem;
}

.color-options {
  display: flex;
  gap: 0.5rem;
}

.color-option {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  cursor: pointer;
  border: 2px solid transparent;
}

.color-option.active {
  border-color: #667eea;
}

.mode-options {
  display: flex;
  gap: 0.5rem;
}

.note-panel {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  padding: 1rem;
  transform: translateY(100%);
  transition: transform 0.3s;
}

.note-panel.visible {
  transform: translateY(0);
}

.note-input {
  width: 100%;
  height: 100px;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 0.5rem;
}
</style>
