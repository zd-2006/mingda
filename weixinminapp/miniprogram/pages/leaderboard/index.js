const app = getApp()
const { get } = require('../../utils/api')
const { getLevel } = require('../../utils/rank')

const TABS = [
  { key: 'food', label: '美食榜' },
  { key: 'teacher', label: '老师榜' },
  { key: 'course', label: '选修课榜' },
  { key: 'major', label: '转专业榜' }
]

function formatList(raw) {
  return raw.map((item, i) => {
    const rating = parseFloat(item.rating)
    const lv = getLevel(rating)
    return {
      ...item,
      rating: rating,
      rank: i + 1,
      levelImage: lv.image
    }
  })
}

Page({
  data: {
    tabs: TABS,
    activeTab: 'food',
    list: [],
    entryCount: 0,
    loading: true
  },

  onLoad() {
    this.loadList()
  },

  onShow() {
    if (!app.globalData.token) {
      wx.redirectTo({ url: '/pages/login/index' })
    }
  },

  onPullDownRefresh() {
    this.loadList(() => wx.stopPullDownRefresh())
  },

  loadList(cb) {
    this.setData({ loading: true })
    const tab = this.data.activeTab

    get('/rank/list', { category: tab })
      .then(data => {
        const list = formatList(data || [])
        this.setData({ list, entryCount: list.length, loading: false })
      })
      .catch(() => {
        this.setData({ list: [], entryCount: 0, loading: false })
      })
      .then(() => { if (cb) cb() })
  },

  switchTab(e) {
    const key = e.currentTarget.dataset.key
    if (key === this.data.activeTab) return
    this.setData({ activeTab: key })
    this.loadList()
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/rank-detail/index?id=' + id + '&category=' + this.data.activeTab })
  }
})
