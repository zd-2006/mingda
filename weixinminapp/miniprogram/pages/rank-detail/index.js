const app = getApp()
const { get, post } = require('../../utils/api')
const { getLevel } = require('../../utils/rank')

const CAT_MAP = { food: '美食', teacher: '老师', course: '选修课', major: '转专业' }

Page({
  data: {
    item: null,
    ratings: [],
    loading: true,
    myScore: 5,
    myContent: '',
    showRate: false
  },

  onLoad(opt) {
    this.itemId = opt.id
    this.category = opt.category || ''
    this.loadDetail()
    this.loadRatings()
  },

  loadDetail() {
    get('/rank/' + this.itemId)
      .then(data => {
        const rating = parseFloat(data.rating)
        const lv = getLevel(rating)
        this.setData({
          item: {
            ...data,
            rating: rating,
            levelLabel: lv.label,
            levelImage: lv.image,
            levelColor: lv.color,
            catLabel: CAT_MAP[this.category] || ''
          },
          loading: false
        })
      })
      .catch(() => {
        this.setData({ loading: false })
      })
  },

  loadRatings() {
    get('/rank/' + this.itemId + '/ratings')
      .then(data => {
        this.setData({ ratings: data || [] })
      })
      .catch(() => {})
  },

  toggleRate() {
    this.setData({ showRate: !this.data.showRate })
  },

  onScoreChange(e) {
    this.setData({ myScore: parseFloat(e.detail.value) })
  },

  onContentInput(e) {
    this.setData({ myContent: e.detail.value })
  },

  submitRate() {
    wx.showLoading({ title: '提交中...' })
    post('/rank/' + this.itemId + '/rate', {
      score: this.data.myScore,
      content: this.data.myContent
    })
      .then(() => {
        wx.hideLoading()
        wx.showToast({ title: '评价成功', icon: 'success' })
        this.setData({ showRate: false, myContent: '' })
        this.loadDetail()
        this.loadRatings()
      })
      .catch(err => {
        wx.hideLoading()
        wx.showToast({ title: err.msg || '评价失败', icon: 'none' })
      })
  }
})
