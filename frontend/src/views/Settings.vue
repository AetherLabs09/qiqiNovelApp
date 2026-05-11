<template>
  <div class="settings-page">
    <header class="page-header">
      <div class="header-content">
        <el-button @click="$router.back()" icon="ArrowLeft" class="back-btn"></el-button>
        <h1>阅读设置</h1>
      </div>
    </header>

    <main class="settings-content">
      <div class="settings-group">
        <h3>字体设置</h3>
        
        <div class="setting-item">
          <label>字体大小</label>
          <div class="setting-control">
            <el-slider 
              v-model="readerStore.settings.fontSize" 
              :min="12" 
              :max="28" 
              @change="saveSettings"
            />
            <span>{{ readerStore.settings.fontSize }}px</span>
          </div>
        </div>

        <div class="setting-item">
          <label>行间距</label>
          <div class="setting-control">
            <el-slider 
              v-model="readerStore.settings.lineSpacing" 
              :min="1.2" 
              :max="2.5" 
              :step="0.1"
              @change="saveSettings"
            />
            <span>{{ readerStore.settings.lineSpacing }}x</span>
          </div>
        </div>

        <div class="setting-item">
          <label>页边距</label>
          <div class="setting-control">
            <el-slider 
              v-model="readerStore.settings.margin" 
              :min="10" 
              :max="50" 
              @change="saveSettings"
            />
            <span>{{ readerStore.settings.margin }}px</span>
          </div>
        </div>

        <div class="setting-item">
          <label>字体类型</label>
          <div class="font-options">
            <el-button 
              :type="readerStore.settings.fontType === 'system' ? 'primary' : 'default'"
              @click="changeFontType('system')"
            >
              系统字体
            </el-button>
            <el-button 
              :type="readerStore.settings.fontType === 'serif' ? 'primary' : 'default'"
              @click="changeFontType('serif')"
            >
              衬线字体
            </el-button>
            <el-button 
              :type="readerStore.settings.fontType === 'sans' ? 'primary' : 'default'"
              @click="changeFontType('sans')"
            >
              无衬线字体
            </el-button>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <h3>背景设置</h3>
        
        <div class="setting-item">
          <label>背景颜色</label>
          <div class="color-options">
            <div 
              v-for="color in backgroundColors" 
              :key="color.value"
              class="color-option"
              :style="{ backgroundColor: color.value }"
              :class="{ active: readerStore.settings.backgroundColor === color.value }"
              @click="changeBackgroundColor(color.value)"
            >
              <span class="color-name">{{ color.name }}</span>
            </div>
          </div>
        </div>

        <div class="setting-item">
          <label>护眼模式</label>
          <el-switch 
            v-model="readerStore.settings.eyeCareMode" 
            @change="saveSettings"
          />
        </div>

        <div class="setting-item">
          <label>夜间模式</label>
          <el-switch 
            v-model="readerStore.settings.nightMode" 
            @change="saveSettings"
          />
        </div>
      </div>

      <div class="settings-group">
        <h3>翻页设置</h3>
        
        <div class="setting-item">
          <label>翻页方式</label>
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
      </div>

      <div class="settings-group">
        <h3>账号设置</h3>
        
        <div class="setting-item" v-if="userStore.user">
          <label>当前用户</label>
          <span class="user-info">{{ userStore.user.username }}</span>
        </div>

        <div class="setting-item">
          <el-button 
            v-if="userStore.user" 
            type="danger" 
            @click="handleLogout"
          >
            退出登录
          </el-button>
          <el-button 
            v-else 
            type="primary" 
            @click="$router.push('/login')"
          >
            登录账号
          </el-button>
        </div>
      </div>

      <div class="settings-group">
        <h3>关于</h3>
        
        <div class="setting-item">
          <label>版本</label>
          <span>v1.0.0</span>
        </div>

        <div class="setting-item">
          <label>版权</label>
          <span>© 2024 七七小说</span>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore, useReaderStore } from '../stores/user'

const userStore = useUserStore()
const readerStore = useReaderStore()

const backgroundColors = [
  { value: '#ffffff', name: '纯白' },
  { value: '#f5f5dc', name: '浅黄' },
  { value: '#e8e8e8', name: '浅灰' },
  { value: '#d4d4d4', name: '深灰' },
  { value: '#cde8ca', name: '护眼绿' },
  { value: '#2c2c2c', name: '夜间' }
]

const saveSettings = () => {
  readerStore.updateSettings(readerStore.settings)
}

const changeBackgroundColor = (color) => {
  readerStore.settings.backgroundColor = color
  readerStore.settings.nightMode = color === '#2c2c2c'
  saveSettings()
}

const changeFontType = (fontType) => {
  readerStore.settings.fontType = fontType
  saveSettings()
}

const changePageMode = (mode) => {
  readerStore.settings.pageMode = mode
  saveSettings()
}

const handleLogout = () => {
  userStore.logout()
  window.location.href = '/'
}
</script>

<style scoped>
.settings-page {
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

.settings-content {
  max-width: 600px;
  margin: 0 auto;
  padding: 1rem;
}

.settings-group {
  background: white;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.settings-group h3 {
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 0;
  border-bottom: 1px solid #f5f5f5;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item label {
  font-weight: 500;
}

.setting-control {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
  justify-content: flex-end;
}

.font-options, .mode-options {
  display: flex;
  gap: 0.5rem;
}

.color-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.color-option {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  cursor: pointer;
  border: 2px solid transparent;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 4px;
}

.color-option.active {
  border-color: #667eea;
}

.color-name {
  font-size: 0.75rem;
  color: rgba(0,0,0,0.6);
  text-shadow: 0 1px 0 rgba(255,255,255,0.5);
}

.user-info {
  color: #667eea;
  font-weight: 500;
}
</style>
