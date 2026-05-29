const app = getApp()
const { get } = require('../../utils/api')

Page({
  data: {
    keyword: '',
    banners: [],
    guides: [],
    loading: true,
    page: 1,
    pageSize: 10,
    hasMore: true,
    loadingMore: false
  },

  onLoad() {
    this.loadAll()
  },

  onShow() {
    if (!app.globalData.token) {
      wx.redirectTo({ url: '/pages/login/index' })
    }
  },

  onPullDownRefresh() {
    this.setData({ page: 1, hasMore: true })
    this.loadAll(() => wx.stopPullDownRefresh())
  },

  onReachBottom() {
    if (!this.data.hasMore || this.data.loadingMore) return
    this.loadMore()
  },

  loadAll(cb) {
    this.setData({ loading: true })
    get('/guide/list', { page: 1, pageSize: this.data.pageSize })
      .then(data => {
        const list = data.records || data.list || data || []
        this.setData({
          banners: list.slice(0, 3),
          guides: list,
          loading: false,
          page: 1,
          hasMore: list.length >= this.data.pageSize
        })
      })
      .catch(() => {
        // 使用默认数据
        this.setData({
          banners: [
            { id: 1, title: '2025新生入学指南', coverUrl: '', summary: '从报到流程到宿舍入住，一文搞定所有入学事项' },
            { id: 2, title: '校园周边美食地图', coverUrl: '', summary: '学长学姐亲测推荐，从食堂到小吃街全覆盖' },
            { id: 3, title: '选课攻略大全', coverUrl: '', summary: '必修选修怎么选？过来人告诉你最全经验' }
          ],
          guides: [
            { id: 1, title: '2025新生入学指南', coverUrl: '', summary: '从报到流程到宿舍入住，一文搞定所有入学事项', createTime: '2025-05-26' },
            { id: 2, title: '校园周边美食地图', coverUrl: '', summary: '学长学姐亲测推荐，从食堂到小吃街全覆盖', createTime: '2025-05-25' },
            { id: 3, title: '选课攻略大全', coverUrl: '', summary: '必修选修怎么选？过来人告诉你最全经验', createTime: '2025-05-24' },
            { id: 4, title: '图书馆使用攻略', coverUrl: '', summary: '自习室预约、借书流程、考试周占座技巧', createTime: '2025-05-23' },
            { id: 5, title: '校园快递收发指南', coverUrl: '', summary: '各快递点位置、营业时间及取件流程', createTime: '2025-05-22' },
            { id: 6, title: '宿舍生活注意事项', coverUrl: '', summary: '水电费缴纳、报修流程、宿舍规章制度', createTime: '2025-05-21' }
          ],
          loading: false,
          hasMore: false
        })
      })
      .finally(() => {
        if (cb) cb()
      })
  },

  loadMore() {
    this.setData({ loadingMore: true })
    const nextPage = this.data.page + 1
    get('/guide/list', { page: nextPage, pageSize: this.data.pageSize })
      .then(data => {
        const list = data.records || data.list || data || []
        this.setData({
          guides: [...this.data.guides, ...list],
          page: nextPage,
          hasMore: list.length >= this.data.pageSize,
          loadingMore: false
        })
      })
      .catch(() => {
        this.setData({ loadingMore: false, hasMore: false })
      })
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value })
  },

  doSearch() {
    const kw = this.data.keyword.trim()
    if (!kw) return
    this.setData({ loading: true, page: 1 })
    get('/guide/list', { keyword: kw, page: 1, pageSize: this.data.pageSize })
      .then(data => {
        const list = data.records || data.list || data || []
        this.setData({ guides: list, loading: false, hasMore: list.length >= this.data.pageSize })
      })
      .catch(() => {
        this.setData({ loading: false })
        wx.showToast({ title: '搜索失败', icon: 'none' })
      })
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/guide-detail/index?id=' + id })
  }
})
