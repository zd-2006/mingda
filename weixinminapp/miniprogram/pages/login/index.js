const app = getApp()
const { post } = require('../../utils/api')

// 获取或生成固定的mock openid（仅开发环境使用）
function getMockOpenid() {
  let mockId = wx.getStorageSync('mock_openid')
  if (!mockId) {
    mockId = 'dev_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
    wx.setStorageSync('mock_openid', mockId)
  }
  return mockId
}

Page({
  data: { loading: false },

  onLoad() {
    if (app.globalData.token) {
      wx.switchTab({ url: '/pages/leaderboard/index' })
    }
  },

  wxLogin() {
    this.setData({ loading: true })
    wx.showLoading({ title: '登录中...' })

    wx.login({
      success: res => {
        if (!res.code) {
          wx.hideLoading()
          this.setData({ loading: false })
          return wx.showToast({ title: '获取code失败', icon: 'none' })
        }
        post('/user/userselves/login', {
          code: res.code,
          openid: getMockOpenid()
        })
          .then(data => {
            wx.hideLoading()
            wx.setStorageSync('token', data.token)
            wx.setStorageSync('userInfo', data.user)
            app.globalData.token = data.token
            app.globalData.userInfo = data.user
            wx.switchTab({ url: '/pages/leaderboard/index' })
          })
          .catch(err => {
            wx.hideLoading()
            this.setData({ loading: false })
            wx.showToast({ title: err.msg || '登录失败', icon: 'none', duration: 3000 })
          })
      },
      fail: () => {
        wx.hideLoading()
        this.setData({ loading: false })
        wx.showToast({ title: '网络异常', icon: 'none' })
      }
    })
  }
})
