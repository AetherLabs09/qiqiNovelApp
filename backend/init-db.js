const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../db/novel.db');
const db = new sqlite3.Database(dbPath);

async function initDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(`CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        icon TEXT,
        sort_order INTEGER DEFAULT 0
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS novels (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        cover TEXT,
        category TEXT NOT NULL,
        description TEXT,
        word_count INTEGER DEFAULT 0,
        chapter_count INTEGER DEFAULT 0,
        views INTEGER DEFAULT 0,
        week_views INTEGER DEFAULT 0,
        completed INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS chapters (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        novel_id INTEGER NOT NULL,
        chapter_number INTEGER NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        word_count INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (novel_id) REFERENCES novels(id)
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        email TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS user_bookshelf (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        novel_id INTEGER NOT NULL,
        group_name TEXT DEFAULT '追更',
        last_read_chapter INTEGER DEFAULT 1,
        read_time TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (novel_id) REFERENCES novels(id),
        UNIQUE(user_id, novel_id)
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS bookmarks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        chapter_id INTEGER NOT NULL,
        note TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (chapter_id) REFERENCES chapters(id)
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS user_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        font_size INTEGER DEFAULT 16,
        line_spacing REAL DEFAULT 1.8,
        margin INTEGER DEFAULT 20,
        background_color TEXT DEFAULT '#ffffff',
        font_type TEXT DEFAULT 'system',
        page_mode TEXT DEFAULT 'click',
        night_mode INTEGER DEFAULT 0,
        eye_care_mode INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
    });

    db.get('SELECT COUNT(*) as count FROM categories', (err, row) => {
      if (row.count === 0) {
        const categories = [
          { name: '都市爽文', icon: '🏙️' },
          { name: '言情穿越', icon: '💑' },
          { name: '玄幻修仙', icon: '⚔️' },
          { name: '武侠世界', icon: '🗡️' },
          { name: '悬疑灵异', icon: '👻' },
          { name: '历史古代', icon: '🏯' },
          { name: '青春校园', icon: '🎓' },
          { name: '科幻未来', icon: '🚀' },
          { name: '游戏竞技', icon: '🎮' },
          { name: '末世生存', icon: '☢️' },
          { name: '豪门总裁', icon: '👔' },
          { name: '萌宠治愈', icon: '🐱' },
          { name: '军事战争', icon: '🎖️' },
          { name: '都市异能', icon: '✨' },
          { name: '重生逆袭', icon: '🔄' },
          { name: '穿越时空', icon: '⏳' },
          { name: '宫廷权谋', icon: '👑' },
          { name: '仙侠奇缘', icon: '🌸' },
          { name: '恐怖惊悚', icon: '😱' },
          { name: '推理破案', icon: '🔍' }
        ];

        let count = 0;
        categories.forEach((cat, index) => {
          db.run('INSERT INTO categories (name, icon, sort_order) VALUES (?, ?, ?)', [cat.name, cat.icon, index], () => {
            count++;
            if (count === categories.length) {
              insertNovels();
            }
          });
        });
      } else {
        db.get('SELECT COUNT(*) as count FROM novels', (err, row) => {
          if (row.count === 0) {
            insertNovels();
          } else {
            console.log('数据库已存在数据');
            db.close();
            resolve();
          }
        });
      }
    });

    function insertNovels() {
      const novels = [
        {
          title: '都市至尊仙尊',
          author: '月下独酌',
          cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=urban%20fantasy%20novel%20cover%20with%20powerful%20hero&image_size=landscape_4_3',
          category: '都市爽文',
          description: '一代仙尊意外重生都市，开启无敌之路。扮猪吃虎，打脸装逼，成就都市传奇！',
          word_count: 2568000,
          chapter_count: 1200,
          views: 5890000,
          week_views: 125000,
          completed: 1
        },
        {
          title: '穿越之锦绣嫡女',
          author: '锦绣未央',
          cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20chinese%20noble%20lady%20elegant%20novel%20cover&image_size=landscape_4_3',
          category: '言情穿越',
          description: '现代女博士穿越成古代嫡女，智斗庶母，巧夺家产，终成一代传奇皇后。',
          word_count: 1890000,
          chapter_count: 850,
          views: 4230000,
          week_views: 89000,
          completed: 1
        },
        {
          title: '万古神帝',
          author: '飞天鱼',
          cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cultivation%20fantasy%20epic%20novel%20cover%20with%20god%20emperor&image_size=landscape_4_3',
          category: '玄幻修仙',
          description: '张若尘逆天崛起，横扫八荒六合，成就万古神帝之位！',
          word_count: 5200000,
          chapter_count: 2300,
          views: 12500000,
          week_views: 340000,
          completed: 0
        },
        {
          title: '剑来',
          author: '烽火戏诸侯',
          cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=wuxia%20sword%20hero%20novel%20cover%20chinese%20style&image_size=landscape_4_3',
          category: '武侠世界',
          description: '一个普通少年，凭借手中一剑，走出了一条不一样的江湖路。',
          word_count: 4800000,
          chapter_count: 2100,
          views: 9800000,
          week_views: 280000,
          completed: 0
        },
        {
          title: '鬼吹灯',
          author: '天下霸唱',
          cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=horror%20mystery%20novel%20cover%20with%20ghost%20and%20lantern&image_size=landscape_4_3',
          category: '悬疑灵异',
          description: '胡八一探墓探险，揭开千年古墓的神秘面纱。',
          word_count: 1500000,
          chapter_count: 560,
          views: 8900000,
          week_views: 67000,
          completed: 1
        },
        {
          title: '明朝那些事儿',
          author: '当年明月',
          cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20history%20ming%20dynasty%20novel%20cover&image_size=landscape_4_3',
          category: '历史古代',
          description: '以史料为基础，以年代和具体人物为主线，全景式展现明朝两百多年的历史。',
          word_count: 2100000,
          chapter_count: 420,
          views: 15600000,
          week_views: 45000,
          completed: 1
        },
        {
          title: '校花的贴身高手',
          author: '鱼人二代',
          cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=school%20romance%20novel%20cover%20with%20beautiful%20girl&image_size=landscape_4_3',
          category: '青春校园',
          description: '林逸成为校花的贴身保镖，开启了一段热血的校园生活。',
          word_count: 7800000,
          chapter_count: 3500,
          views: 23400000,
          week_views: 180000,
          completed: 0
        },
        {
          title: '三体',
          author: '刘慈欣',
          cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=science%20fiction%20novel%20cover%20with%20three%20suns&image_size=landscape_4_3',
          category: '科幻未来',
          description: '地球文明与三体文明的史诗级碰撞，展现宇宙的浩瀚与黑暗森林法则。',
          word_count: 900000,
          chapter_count: 180,
          views: 18900000,
          week_views: 56000,
          completed: 1
        }
      ];

      let novelCount = 0;
      novels.forEach(novel => {
        db.run(
          'INSERT INTO novels (title, author, cover, category, description, word_count, chapter_count, views, week_views, completed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [novel.title, novel.author, novel.cover, novel.category, novel.description, 
           novel.word_count, novel.chapter_count, novel.views, novel.week_views, novel.completed],
          function(err) {
            const novelId = this.lastID;
            let chapterCount = 0;
            for (let i = 1; i <= 10; i++) {
              const content = generateChapterContent(novel.title, i);
              db.run(
                'INSERT INTO chapters (novel_id, chapter_number, title, content, word_count) VALUES (?, ?, ?, ?, ?)',
                [novelId, i, `第${i}章 ${generateChapterTitle(i)}`, content, content.length],
                () => {
                  chapterCount++;
                  if (chapterCount === 10) {
                    novelCount++;
                    if (novelCount === novels.length) {
                      console.log('数据库初始化完成！');
                      db.close();
                      resolve();
                    }
                  }
                }
              );
            }
          }
        );
      });
    }
  });
}

function generateChapterTitle(num) {
  const titles = [
    '初入江湖', '奇遇连连', '锋芒初露', '暗流涌动', '生死对决',
    '秘境探险', '神功大成', '名扬天下', '巅峰对决', '大结局'
  ];
  return titles[num - 1] || `第${num}章`;
}

function generateChapterContent(novelTitle, chapterNum) {
  const contents = [
    `${novelTitle}第${chapterNum}章内容。清晨的阳光透过窗户洒进房间，主角缓缓睁开眼睛，新的一天开始了。他不知道，今天将是改变命运的一天。`,
    `本章讲述了主角在都市中遇到的种种奇遇，结识了新朋友，也遇到了新的挑战。神秘的力量开始觉醒，命运的齿轮开始转动。`,
    `随着剧情的发展，主角的实力逐渐提升，开始崭露头角，引起了各方势力的关注。一场巨大的阴谋正在悄然酝酿。`,
    `暗流涌动，危机四伏。主角必须在重重迷雾中找到真相，保护自己和身边的人。每一步都充满危险，每一个选择都至关重要。`,
    `生死对决即将展开，主角能否战胜强大的敌人，守护自己所珍视的一切？战斗一触即发，谁能笑到最后？`,
    `秘境之中危机重重，但也机遇无限。主角将在这里获得意想不到的收获，实力得到质的飞跃。`,
    `历经千辛万苦，主角终于神功大成，实力达到了前所未有的境界。是时候回去面对那些曾经看不起他的人了。`,
    `一战成名，主角的名字传遍了整个江湖，成为了众人敬仰的存在。但高处不胜寒，新的挑战正在等待着他。`,
    `巅峰对决，宿命之战。主角与最终BOSS展开了惊心动魄的较量，天地变色，山河破碎。`,
    `大结局。一切尘埃落定，主角终于实现了自己的梦想，迎来了美好的结局。新的故事即将开始...`
  ];
  return contents[chapterNum - 1] || `这是${novelTitle}第${chapterNum}章的内容...`;
}

initDatabase();
