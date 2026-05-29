const app = getApp()
const { get } = require('../../utils/api')

Page({
  data: {
    userInfo: null,
    myPostCount: 0
  },

  onLoad() {},

  onShow() {
    if (!app.globalData.token) {
      wx.redirectTo({ url: '/pages/login/index' })
      return
    }
    this.setData({ userInfo: app.globalData.userInfo })
    this.loadProfile()
  },

  loadProfile() {
    get('/user/userselves/profile')
      .then(data => {
        this.setData({
          userInfo: data,
          myPostCount: 0
        })
        app.globalData.userInfo = data
        wx.setStorageSync('userInfo', data)
      })
      .catch(() => {})
  },

  goEditProfile() {
    wx.navigateTo({ url: '/pages/edit-profile/index' })
  },

  goMyPosts() {
    wx.navigateTo({ url: '/pages/my-posts/index' })
  },

  goMyFavorites() {
    wx.navigateTo({ url: '/pages/my-favorites/index' })
  },

  goAbout() {
    wx.showModal({
      title: '关于鸣大',
      content: '鸣大校园匿名社区\n为本校学生提供匿名娱乐与互助交流的平台\n\n核心功能：新生校园指南、选修课避雷/安利评分、匿名吐槽与经验分享',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: res => {
        if (res.confirm) {
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          app.globalData.token = ''
          app.globalData.userInfo = null
          wx.reLaunch({ url: '/pages/login/index' })
        }
      }
    })
  }
})
