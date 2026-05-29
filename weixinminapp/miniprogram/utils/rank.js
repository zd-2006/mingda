// 评分等级配置：满分10.0
// 8-10 夯, 6-8 顶级, 4-6 人上人, 2-4 NPC, 0-2 拉
const LEVELS = [
  { key: 'hang',  label: '夯',     min: 8,  max: 10, image: '/images/rank/hang.jpg',      color: '#FFD700' },
  { key: 'top',   label: '顶级',   min: 6,  max: 8,  image: '/images/rank/top.jpg',       color: '#FF6B35' },
  { key: 'up',    label: '人上人', min: 4,  max: 6,  image: '/images/rank/hang-crown.jpg', color: '#27a05a' },
  { key: 'npc',   label: 'NPC',    min: 2,  max: 4,  image: '/images/rank/npc.jpg',        color: '#5e8b2b' },
  { key: 'la',    label: '拉',     min: 0,  max: 2,  image: '/images/rank/la.jpg',         color: '#d14545' }
]

function getLevel(rating) {
  for (const lv of LEVELS) {
    if (rating >= lv.min && rating < lv.max) return lv
  }
  // 满分10.0 归到夯
  if (rating >= 10) return LEVELS[0]
  return LEVELS[LEVELS.length - 1]
}

module.exports = { LEVELS, getLevel }
