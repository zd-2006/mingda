const { get, post } = require('../../utils/api')
const app = getApp()

const ATTR_MAP = { recommend: '推荐', avoid: '避雷', neutral: '中立' }

function starArr(n) {
  const r = []
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(n)) r.push('full')
    else if (i === Math.ceil(n) && n % 1 >= 0.25) r.push('half')
    else r.push('empty')
  }
  return r
}

function fmtTime(ts) {
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000)
  if (s < 60) return '刚刚'
  if (s < 3600) return Math.floor(s / 60) + '分钟前'
  if (s < 86400) return Math.floor(s / 3600) + '小时前'
  if (s < 604800) return Math.floor(s / 86400) + '天前'
  const d = new Date(ts)
  return (d.getMonth() + 1) + '/' + d.getDate()
}

Page({
  data: {
    post: null,
    comments: [],
    inputVal: '',
    loading: true
  },

  onLoad(opt) {
    const id = parseInt(opt.id)
    this.postId = id
    this.loadPost(id)
    this.loadComments(id)
  },

  loadPost(id) {
    get('/post/' + id)
      .then(data => {
        this.setData({
          post: {
            ...data,
            stars: starArr(data.rating),
            timeText: fmtTime(data.createTime),
            attitudeLabel: ATTR_MAP[data.attitude]
          },
          loading: false
        })
      })
      .catch(() => {
        wx.showToast({ title: '帖子不存在', icon: 'none' })
        setTimeout(() => wx.navigateBack(), 1000)
      })
  },

  loadComments(id) {
    get('/post/' + id + '/comments')
      .then(data => {
        const list = data.records || data.list || data || []
        this.setData({ comments: list })
      })
      .catch(() => {
        this.setData({ comments: [] })
      })
  },

  inputChange(e) {
    this.setData({ inputVal: e.detail.value })
  },

  submit() {
    const text = this.data.inputVal.trim()
    if (!text) return wx.showToast({ title: '请输入内容', icon: 'none' })

    post('/post/' + this.postId + '/comment', { content: text })
      .then(data => {
        const cmt = {
          nickname: app.globalData.userInfo?.nickname || '匿名用户',
          content: text,
          time: '刚刚',
          likes: 0
        }
        this.setData({
          comments: [cmt, ...this.data.comments],
          inputVal: '',
          'post.commentCount': (this.data.post.commentCount || 0) + 1
        })
        wx.showToast({ title: '评论成功', icon: 'success' })
      })
      .catch(() => {
        wx.showToast({ title: '评论失败', icon: 'none' })
      })
  }
})
