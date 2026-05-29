const { get } = require('../../utils/api')

Page({
  data: {
    list: [],
    loading: true
  },

  onLoad() {
    this.loadList()
  },

  onPullDownRefresh() {
    this.loadList(() => wx.stopPullDownRefresh())
  },

  loadList(cb) {
    this.setData({ loading: true })
    get('/post/my-favorites')
      .then(data => {
        const list = data.records || data.list || data || []
        this.setData({ list, loading: false })
      })
      .catch(() => {
        this.setData({ list: [], loading: false })
      })
      .finally(() => { if (cb) cb() })
  },

  goDetail(e) {
    wx.navigateTo({ url: '/pages/post-detail/index?id=' + e.currentTarget.dataset.id })
  }
})
