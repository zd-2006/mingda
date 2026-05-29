const app = getApp()
const { get, post, BASE } = require('../../utils/api')

// 判断是否是本地临时文件路径
function isLocalFile(path) {
  if (!path) return false
  return path.startsWith('wxfile://') || path.startsWith('http://tmp/') || path.indexOf('Temp') > -1 || path.indexOf('tmp') > -1
}

Page({
  data: {
    userInfo: {},
    nickname: '',
    avatar: '',
    gender: 0,
    genders: ['未知', '男', '女'],
    saving: false
  },

  onLoad() {
    const info = app.globalData.userInfo || {}
    this.setData({
      userInfo: info,
      nickname: info.nickname || '',
      avatar: info.avatar || '',
      gender: info.gender || 0
    })
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value })
  },

  chooseAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      success: res => {
        const path = res.tempFilePaths[0]
        console.log('选中的头像路径:', path)
        this.setData({ avatar: path })
      }
    })
  },

  onGenderChange(e) {
    this.setData({ gender: parseInt(e.detail.value) })
  },

  save() {
    const nickname = this.data.nickname.trim()
    if (!nickname) {
      return wx.showToast({ title: '请输入昵称', icon: 'none' })
    }
    if (nickname.length > 20) {
      return wx.showToast({ title: '昵称不能超过20个字', icon: 'none' })
    }

    this.setData({ saving: true })
    wx.showLoading({ title: '保存中...' })

    const doSave = (avatarUrl) => {
      console.log('保存资料, avatar:', avatarUrl, 'nickname:', nickname)
      wx.request({
        url: BASE + '/user/userselves/profile',
        method: 'PUT',
        header: {
          'content-type': 'application/json',
          token: wx.getStorageSync('token')
        },
        data: {
          nickname: nickname,
          avatar: avatarUrl || null,
          gender: this.data.gender
        },
        success: res => {
          wx.hideLoading()
          this.setData({ saving: false })
          console.log('保存响应:', res.data)
          if (res.data.code === 1) {
            const info = app.globalData.userInfo || {}
            info.nickname = nickname
            if (avatarUrl) info.avatar = avatarUrl
            info.gender = this.data.gender
            app.globalData.userInfo = info
            wx.setStorageSync('userInfo', info)
            wx.showToast({ title: '保存成功', icon: 'success' })
            setTimeout(() => wx.navigateBack(), 1000)
          } else {
            wx.showToast({ title: res.data.msg || '保存失败', icon: 'none' })
          }
        },
        fail: err => {
          wx.hideLoading()
          this.setData({ saving: false })
          console.log('保存失败:', err)
          wx.showToast({ title: '网络异常', icon: 'none' })
        }
      })
    }

    // 判断是否需要上传头像
    if (isLocalFile(this.data.avatar)) {
      const uploadUrl = BASE + '/common/upload'
      console.log('上传头像到:', uploadUrl, '文件:', this.data.avatar)
      wx.uploadFile({
        url: uploadUrl,
        filePath: this.data.avatar,
        name: 'file',
        header: { token: wx.getStorageSync('token') },
        success: res => {
          console.log('上传响应:', res)
          try {
            const data = JSON.parse(res.data)
            doSave(data.data || '')
          } catch (e) {
            console.log('解析上传结果失败:', e)
            doSave('')
          }
        },
        fail: err => {
          console.log('上传失败:', err)
          doSave('')
        }
      })
    } else {
      doSave(this.data.avatar)
    }
  }
})
