const { post } = require('../../utils/api')

const CAT_LABEL = { food: '美食榜', teacher: '老师榜', course: '选修课榜', major: '转专业榜' }

function getScoreColor(score) {
  if (score >= 8) return '#e6a23c'
  if (score >= 6) return '#e8883c'
  if (score >= 4) return '#67c23a'
  if (score >= 2) return '#909399'
  return '#f56c6c'
}

Page({
  data: {
    category: '',
    catLabel: '',
    name: '',
    description: '',
    score: 5,
    scoreColor: getScoreColor(5),
    scoreLabel: '人上人',
    content: '',
    sending: false
  },

  onLoad(opt) {
    this.setData({
      category: opt.category || 'food',
      catLabel: CAT_LABEL[opt.category] || '美食榜'
    })
  },

  onName(e) { this.setData({ name: e.detail.value }) },
  onDesc(e) { this.setData({ description: e.detail.value }) },
  onContent(e) { this.setData({ content: e.detail.value }) },

  onScoreChange(e) {
    var score = parseFloat(e.detail.value)
    this.setData({
      score: score,
      scoreColor: getScoreColor(score),
      scoreLabel: score >= 8 ? '夯' : score >= 6 ? '顶级' : score >= 4 ? '人上人' : score >= 2 ? 'NPC' : '拉'
    })
  },

  submit() {
    var that = this
    var name = this.data.name.trim()
    if (!name) {
      wx.showToast({ title: '请填写名称', icon: 'none' })
      return
    }

    this.setData({ sending: true })
    wx.showLoading({ title: '提交中...' })

    // 先创建条目
    post('/rank/create', {
      name: name,
      category: this.data.category,
      description: this.data.description.trim()
    })
      .then(function(res) {
        // 创建成功后，如果后端返回了id，则提交评分
        var itemId = res
        if (itemId) {
          return post('/rank/' + itemId + '/rate', {
            score: that.data.score,
            content: that.data.content.trim()
          })
        }
      })
      .then(function() {
        wx.hideLoading()
        wx.showToast({ title: '发布成功', icon: 'success' })
        setTimeout(function() { wx.navigateBack() }, 1200)
      })
      .catch(function(err) {
        wx.hideLoading()
        wx.showToast({ title: err.msg || '发布失败', icon: 'none' })
      })
  }
})
