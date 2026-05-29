-- 评分条目表
CREATE TABLE IF NOT EXISTS `rank_item` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL COMMENT '条目名称',
  `category` VARCHAR(20) NOT NULL COMMENT '分类: food/teacher/course/major',
  `rating` DECIMAL(3,1) DEFAULT 0 COMMENT '平均评分',
  `rating_count` INT DEFAULT 0 COMMENT '评分人数',
  `description` VARCHAR(500) DEFAULT '' COMMENT '描述',
  `image` VARCHAR(255) DEFAULT '' COMMENT '封面图URL',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评分条目表';

-- 用户评分记录表
CREATE TABLE IF NOT EXISTS `rank_rating` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `item_id` BIGINT NOT NULL COMMENT '条目ID',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `score` DECIMAL(3,1) NOT NULL COMMENT '评分',
  `content` VARCHAR(500) DEFAULT '' COMMENT '评价内容',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_item_id` (`item_id`),
  UNIQUE KEY `uk_user_item` (`user_id`, `item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户评分记录表';

-- 初始数据
INSERT INTO `rank_item` (`name`, `category`, `rating`, `rating_count`) VALUES
('二食堂麻辣香锅', 'food', 9.5, 128),
('一食堂煎饼果子', 'food', 9.2, 96),
('三食堂黄焖鸡', 'food', 8.8, 85),
('小吃街烤冷面', 'food', 7.3, 72),
('二食堂酸菜鱼', 'food', 5.4, 64),
('一食堂豆浆油条', 'food', 3.5, 58),
('三食堂螺蛳粉', 'food', 1.8, 44),
('王老师·高等数学', 'teacher', 9.7, 203),
('李老师·线性代数', 'teacher', 9.4, 156),
('张老师·大学英语', 'teacher', 7.1, 134),
('刘老师·数据结构', 'teacher', 5.6, 98),
('陈老师·毛概', 'teacher', 3.8, 87),
('电影鉴赏', 'course', 9.6, 167),
('心理学导论', 'course', 8.3, 145),
('摄影基础', 'course', 6.9, 112),
('音乐欣赏', 'course', 4.7, 93),
('书法艺术', 'course', 2.5, 76),
('计算机科学', 'major', 9.8, 312),
('软件工程', 'major', 8.5, 267),
('人工智能', 'major', 7.2, 198),
('金融学', 'major', 5.8, 156),
('土木工程', 'major', 3.3, 89);
