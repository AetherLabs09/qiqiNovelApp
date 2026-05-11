<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-header">
        <h1>📚 七七小说</h1>
        <p>创建新账号</p>
      </div>

      <el-form :model="form" class="register-form">
        <el-form-item label="用户名">
          <el-input 
            v-model="form.username" 
            placeholder="请输入用户名"
          />
        </el-form-item>

        <el-form-item label="密码">
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="请输入密码"
          />
        </el-form-item>

        <el-form-item label="确认密码">
          <el-input 
            v-model="form.confirmPassword" 
            type="password" 
            placeholder="请再次输入密码"
          />
        </el-form-item>

        <el-form-item label="邮箱">
          <el-input 
            v-model="form.email" 
            type="email" 
            placeholder="请输入邮箱（选填）"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleRegister" class="register-btn">
            注册
          </el-button>
        </el-form-item>
      </el-form>

      <div class="register-footer">
        <span>已有账号？</span>
        <el-button @click="$router.push('/login')" text>立即登录</el-button>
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
  password: '',
  confirmPassword: '',
  email: ''
})

const handleRegister = async () => {
  if (form.value.password !== form.value.confirmPassword) {
    alert('两次输入的密码不一致')
    return
  }
  
  const res = await axios.post('/api/auth/register', {
    username: form.value.username,
    password: form.value.password,
    email: form.value.email
  })
  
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
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.register-container {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
  width: 100%;
  max-width: 400px;
}

.register-header {
  text-align: center;
  margin-bottom: 2rem;
}

.register-header h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.register-header p {
  color: #666;
}

.register-form {
  margin-bottom: 1.5rem;
}

.register-btn {
  width: 100%;
}

.register-footer {
  text-align: center;
  color: #999;
}

.register-footer span {
  margin-right: 0.5rem;
}
</style>
