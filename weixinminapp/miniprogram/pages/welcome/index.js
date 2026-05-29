Page({
  data: {},
  onLoad() {
    setTimeout(() => {
      const token = wx.getStorageSync('token')
      if (token) {
        wx.switchTab({ url: '/pages/leaderboard/index' })
      } else {
        wx.redirectTo({ url: '/pages/login/index' })
      }
    }, 2000)
  }
})
