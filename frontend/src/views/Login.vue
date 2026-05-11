<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <h1>📚 七七小说</h1>
        <p>欢迎回来</p>
      </div>

      <el-form :model="form" class="login-form">
        <el-form-item label="用户名">
          <el-input 
            v-model="form.username" 
            placeholder="请输入用户名"
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item label="密码">
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="请输入密码"
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleLogin" class="login-btn">
            登录
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-footer">
        <span>还没有账号？</span>
        <el-button @click="$router.push('/register')" text>立即注册</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()
const form = ref({
  username: '',
  password: ''
})

const handleLogin = async () => {
  const res = await axios.post('/api/auth/login', form.value)
  if (res.data.success) {
    userStore.login(
      { userId: res.data.userId, username: res.data.username },
      res.data.token
    )
    window.location.href = '/'
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-container {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
  width: 100%;
  max-width: 400px;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.login-header h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.login-header p {
  color: #666;
}

.login-form {
  margin-bottom: 1.5rem;
}

.login-btn {
  width: 100%;
}

.login-footer {
  text-align: center;
  color: #999;
}

.login-footer span {
  margin-right: 0.5rem;
}
</style>
