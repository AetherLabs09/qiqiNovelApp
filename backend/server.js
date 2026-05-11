const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const SECRET_KEY = 'qixi_novel_secret_key_2024';

const dbPath = path.join(__dirname, '../db/novel.db');
const db = new sqlite3.Database(dbPath);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, '../frontend/dist')));

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ error: '未授权' });
  
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ error: '无效令牌' });
    req.user = user;
    next();
  });
};

app.post('/api/auth/register', (req, res) => {
  const { username, password, email } = req.body;
  bcrypt.hash(password, 10, (err, hash) => {
    if (err) return res.status(500).json({ error: '服务器错误' });
    
    db.run(
      'INSERT INTO users (username, password, email) VALUES (?, ?, ?)',
      [username, hash, email],
      function(err) {
        if (err) return res.status(500).json({ error: '注册失败' });
        const token = jwt.sign({ userId: this.lastID, username }, SECRET_KEY, { expiresIn: '7d' });
        res.json({ success: true, token, userId: this.lastID, username });
      }
    );
  });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (!user) return res.status(401).json({ error: '用户名或密码错误' });
    
    bcrypt.compare(password, user.password, (err, result) => {
      if (!result) return res.status(401).json({ error: '用户名或密码错误' });
      const token = jwt.sign({ userId: user.id, username: user.username }, SECRET_KEY, { expiresIn: '7d' });
      res.json({ success: true, token, userId: user.id, username: user.username });
    });
  });
});

app.get('/api/novels', (req, res) => {
  const { category, keyword, author, page = 1, limit = 20 } = req.query;
  let query = 'SELECT * FROM novels WHERE 1=1';
  let params = [];
  
  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }
  if (keyword) {
    query += ' AND (title LIKE ? OR description LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }
  if (author) {
    query += ' AND author = ?';
    params.push(author);
  }
  
  query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));
  
  db.all(query, params, (err, novels) => {
    if (err) return res.status(500).json({ error: '查询失败' });
    db.get('SELECT COUNT(*) as total FROM novels WHERE 1=1' + 
      (category ? ' AND category = ?' : '') + 
      (keyword ? ' AND (title LIKE ? OR description LIKE ?)' : '') +
      (author ? ' AND author = ?' : ''), params.slice(0, -2), (err, count) => {
      res.json({ novels, total: count?.total || 0 });
    });
  });
});

app.get('/api/novels/:id', (req, res) => {
  db.get('SELECT * FROM novels WHERE id = ?', [req.params.id], (err, novel) => {
    if (!novel) return res.status(404).json({ error: '小说不存在' });
    db.all('SELECT * FROM chapters WHERE novel_id = ? ORDER BY chapter_number', [req.params.id], (err, chapters) => {
      res.json({ ...novel, chapters });
    });
  });
});

app.get('/api/chapters/:id', (req, res) => {
  db.get('SELECT * FROM chapters WHERE id = ?', [req.params.id], (err, chapter) => {
    if (!chapter) return res.status(404).json({ error: '章节不存在' });
    res.json(chapter);
  });
});

app.get('/api/categories', (req, res) => {
  db.all('SELECT * FROM categories', (err, categories) => {
    res.json(categories);
  });
});

app.get('/api/rankings/:type', (req, res) => {
  const { type } = req.params;
  let orderBy = 'views DESC';
  if (type === 'new') orderBy = 'created_at DESC';
  if (type === 'completed') orderBy = 'completed DESC, views DESC';
  if (type === 'rising') orderBy = 'week_views DESC';
  
  db.all(`SELECT * FROM novels ORDER BY ${orderBy} LIMIT 20`, (err, novels) => {
    res.json(novels);
  });
});

app.get('/api/recommendations/:userId', (req, res) => {
  db.all(`SELECT n.* FROM novels n 
    LEFT JOIN user_bookshelf ub ON n.id = ub.novel_id 
    WHERE ub.user_id = ? OR n.id NOT IN (SELECT novel_id FROM user_bookshelf WHERE user_id = ?)
    ORDER BY views DESC LIMIT 10`, [req.params.userId, req.params.userId], (err, novels) => {
    res.json(novels);
  });
});

app.post('/api/bookshelf/add', authenticateToken, (req, res) => {
  const { novelId, group } = req.body;
  db.run('INSERT OR REPLACE INTO user_bookshelf (user_id, novel_id, group_name, last_read_chapter) VALUES (?, ?, ?, ?)',
    [req.user.userId, novelId, group || '追更', 1],
    (err) => {
      if (err) return res.status(500).json({ error: '添加失败' });
      res.json({ success: true });
    }
  );
});

app.get('/api/bookshelf/:userId', (req, res) => {
  const { group, sortBy = 'read_time' } = req.query;
  let query = `SELECT ub.*, n.title, n.author, n.cover, n.chapter_count 
    FROM user_bookshelf ub 
    JOIN novels n ON ub.novel_id = n.id 
    WHERE ub.user_id = ?`;
  let params = [req.params.userId];
  
  if (group) {
    query += ' AND ub.group_name = ?';
    params.push(group);
  }
  
  let orderBy = sortBy === 'title' ? 'n.title ASC' : 'ub.read_time DESC';
  query += ` ORDER BY ${orderBy}`;
  
  db.all(query, params, (err, books) => {
    res.json(books);
  });
});

app.put('/api/bookshelf/update', authenticateToken, (req, res) => {
  const { novelId, group, lastReadChapter } = req.body;
  let query = 'UPDATE user_bookshelf SET read_time = CURRENT_TIMESTAMP';
  let params = [];
  
  if (group) {
    query += ', group_name = ?';
    params.push(group);
  }
  if (lastReadChapter) {
    query += ', last_read_chapter = ?';
    params.push(lastReadChapter);
  }
  
  query += ' WHERE user_id = ? AND novel_id = ?';
  params.push(req.user.userId, novelId);
  
  db.run(query, params, (err) => {
    if (err) return res.status(500).json({ error: '更新失败' });
    res.json({ success: true });
  });
});

app.delete('/api/bookshelf/remove', authenticateToken, (req, res) => {
  const { novelId } = req.body;
  db.run('DELETE FROM user_bookshelf WHERE user_id = ? AND novel_id = ?',
    [req.user.userId, novelId],
    (err) => {
      if (err) return res.status(500).json({ error: '删除失败' });
      res.json({ success: true });
    }
  );
});

app.post('/api/bookmarks/add', authenticateToken, (req, res) => {
  const { chapterId, note } = req.body;
  db.run('INSERT INTO bookmarks (user_id, chapter_id, note, created_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)',
    [req.user.userId, chapterId, note],
    (err) => {
      if (err) return res.status(500).json({ error: '添加失败' });
      res.json({ success: true });
    }
  );
});

app.get('/api/bookmarks/:userId', (req, res) => {
  db.all(`SELECT b.*, c.title as chapter_title, n.title as novel_title 
    FROM bookmarks b 
    JOIN chapters c ON b.chapter_id = c.id 
    JOIN novels n ON c.novel_id = n.id 
    WHERE b.user_id = ? ORDER BY b.created_at DESC`, [req.params.userId], (err, bookmarks) => {
    res.json(bookmarks);
  });
});

app.get('/api/users/:userId/settings', (req, res) => {
  db.get('SELECT * FROM user_settings WHERE user_id = ?', [req.params.userId], (err, settings) => {
    res.json(settings || {
      fontSize: 16,
      lineSpacing: 1.8,
      margin: 20,
      backgroundColor: '#ffffff',
      fontType: 'system',
      pageMode: 'click',
      nightMode: false,
      eyeCareMode: false
    });
  });
});

app.put('/api/users/:userId/settings', authenticateToken, (req, res) => {
  const settings = req.body;
  db.run(`INSERT OR REPLACE INTO user_settings (user_id, font_size, line_spacing, margin, 
    background_color, font_type, page_mode, night_mode, eye_care_mode) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.userId, settings.fontSize, settings.lineSpacing, settings.margin,
     settings.backgroundColor, settings.fontType, settings.pageMode, 
     settings.nightMode ? 1 : 0, settings.eyeCareMode ? 1 : 0],
    (err) => {
      if (err) return res.status(500).json({ error: '保存失败' });
      res.json({ success: true });
    }
  );
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
