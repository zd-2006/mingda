const app = getApp()
const { get } = require('../../utils/api')

const TABS = [
  { key: 'all', label: '全部' },
  { key: 'course', label: '课程' },
  { key: 'canteen', label: '食堂' },
  { key: 'chat', label: '杂谈' }
]

const SORTS = [
  { key: 'time', label: '按时间' },
  { key: 'rating', label: '按评分' }
]

const ATTR_MAP = { recommend: '推荐', avoid: '避雷', neutral: '中立' }
const RATE_TIP = { recommend: '#2a9d5e', avoid: '#d14545', neutral: '#888' }

function fmtTime(ts) {
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000)
  if (s < 60) return '刚刚'
  if (s < 3600) return Math.floor(s / 60) + '分钟前'
  if (s < 86400) return Math.floor(s / 3600) + '小时前'
  if (s < 604800) return Math.floor(s / 86400) + '天前'
  const d = new Date(ts)
  return (d.getMonth() + 1) + '/' + d.getDate()
}

function starArr(n) {
  const r = []
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(n)) r.push('full')
    else if (i === Math.ceil(n) && n % 1 >= 0.25) r.push('half')
    else r.push('empty')
  }
  return r
}

Page({
  data: {
    tabs: TABS,
    sorts: SORTS,
    activeTab: 'all',
    activeSort: 'time',
    list: [],
    loading: true,
    page: 1,
    pageSize: 10,
    hasMore: true,
    loadingMore: false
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
    this.setData({ page: 1, hasMore: true })
    this.loadList(() => wx.stopPullDownRefresh())
  },

  onReachBottom() {
    if (!this.data.hasMore || this.data.loadingMore) return
    this.loadMore()
  },

  loadList(cb) {
    this.setData({ loading: true })
    const params = {
      page: 1,
      pageSize: this.data.pageSize,
      sort: this.data.activeSort
    }
    if (this.data.activeTab !== 'all') {
      params.category = this.data.activeTab
    }

    get('/post/list', params)
      .then(data => {
        const list = (data.records || data.list || data || []).map(p => this.formatPost(p))
        this.setData({
          list,
          loading: false,
          page: 1,
          hasMore: list.length >= this.data.pageSize
        })
      })
      .catch(() => {
        this.setData({ list: [], loading: false })
      })
      .finally(() => { if (cb) cb() })
  },

  loadMore() {
    this.setData({ loadingMore: true })
    const nextPage = this.data.page + 1
    const params = {
      page: nextPage,
      pageSize: this.data.pageSize,
      sort: this.data.activeSort
    }
    if (this.data.activeTab !== 'all') {
      params.category = this.data.activeTab
    }

    get('/post/list', params)
      .then(data => {
        const list = (data.records || data.list || data || []).map(p => this.formatPost(p))
        this.setData({
          list: [...this.data.list, ...list],
          page: nextPage,
          hasMore: list.length >= this.data.pageSize,
          loadingMore: false
        })
      })
      .catch(() => {
        this.setData({ loadingMore: false })
      })
  },

  formatPost(p) {
    return {
      ...p,
      timeText: fmtTime(p.createTime),
      stars: starArr(p.rating),
      attitudeLabel: ATTR_MAP[p.attitude],
      attitudeColor: RATE_TIP[p.attitude]
    }
  },

  switchTab(e) {
    const key = e.currentTarget.dataset.key
    if (key === this.data.activeTab) return
    this.setData({ activeTab: key, page: 1, hasMore: true })
    this.loadList()
  },

  switchSort(e) {
    const key = e.currentTarget.dataset.key
    if (key === this.data.activeSort) return
    this.setData({ activeSort: key, page: 1, hasMore: true })
    this.loadList()
  },

  goDetail(e) {
    wx.navigateTo({ url: '/pages/post-detail/index?id=' + e.currentTarget.dataset.id })
  },

  goPublish() {
    wx.navigateTo({ url: '/pages/publish/index' })
  }
})
