const { post: apiPost } = require('../../utils/api')

const SUB = {
  course: ['高数', '线代', '英语', '政治', '专业课', '选修', '其他'],
  canteen: ['一食堂', '二食堂', '三食堂', '小吃街', '外卖', '其他'],
  chat: ['宿舍', '社团', '网络', '校园服务', '考试', '其他']
}

Page({
  data: {
    cats: ['课程', '食堂', '杂谈'],
    catIdx: 0,
    catKey: 'course',
    subs: SUB.course,
    subIdx: 0,
    subVal: '高数',
    attitudes: [
      { key: 'recommend', label: '推荐', icon: '👍' },
      { key: 'neutral', label: '中立', icon: '🤔' },
      { key: 'avoid', label: '避雷', icon: '💣' }
    ],
    attIdx: 1,
    attKey: 'neutral',
    title: '',
    rating: 3,
    content: '',
    images: [],
    sending: false
  },

  pickCat(e) {
    const i = parseInt(e.currentTarget.dataset.idx)
    const key = ['course', 'canteen', 'chat'][i]
    const subs = SUB[key] || []
    this.setData({ catIdx: i, catKey: key, subs, subIdx: 0, subVal: subs[0] || '' })
  },

  pickSub(e) {
    const i = parseInt(e.currentTarget.dataset.idx)
    this.setData({ subIdx: i, subVal: this.data.subs[i] })
  },

  pickAtt(e) {
    const i = parseInt(e.currentTarget.dataset.idx)
    this.setData({ attIdx: i, attKey: this.data.attitudes[i].key })
  },

  onTitle(e) { this.setData({ title: e.detail.value }) },
  onContent(e) { this.setData({ content: e.detail.value }) },
  onRating(e) { this.setData({ rating: e.detail.value }) },

  chooseImg() {
    const left = 3 - this.data.images.length
    if (left <= 0) { wx.showToast({ title: '最多3张', icon: 'none' }); return }
    wx.chooseImage({ count: left, sizeType: ['compressed'], success: res => {
      this.setData({ images: [...this.data.images, ...res.tempFilePaths] })
    }})
  },

  delImg(e) {
    const i = e.currentTarget.dataset.idx
    this.setData({ images: this.data.images.filter((_, j) => j !== i) })
  },

  submit() {
    if (!this.data.title.trim()) { wx.showToast({ title: '请填写标题', icon: 'none' }); return }
    if (!this.data.content.trim()) { wx.showToast({ title: '请填写内容', icon: 'none' }); return }

    this.setData({ sending: true })
    wx.showLoading({ title: '发布中...' })

    const body = {
      title: this.data.title,
      content: this.data.content,
      category: this.data.catKey,
      subTag: this.data.subVal,
      attitude: this.data.attKey,
      rating: this.data.rating
    }

    // 如果有图片，先上传
    if (this.data.images.length > 0) {
      this.uploadImages().then(imageUrls => {
        body.imageUrl = imageUrls[0] || ''
        this.doPublish(body)
      }).catch(() => {
        this.doPublish(body)
      })
    } else {
      this.doPublish(body)
    }
  },

  uploadImages() {
    const token = wx.getStorageSync('token')
    return Promise.all(this.data.images.map(path => {
      return new Promise((resolve, reject) => {
        wx.uploadFile({
          url: require('../../utils/api').BASE + '/common/upload',
          filePath: path,
          name: 'file',
          header: { token },
          success: res => {
            try {
              const data = JSON.parse(res.data)
              resolve(data.data || '')
            } catch(e) { resolve('') }
          },
          fail: () => resolve('')
        })
      })
    }))
  },

  doPublish(body) {
    apiPost('/post/create', body)
      .then(() => {
        wx.hideLoading()
        wx.showToast({ title: '发布成功', icon: 'success' })
        setTimeout(() => wx.navigateBack(), 1200)
      })
      .catch(err => {
        wx.hideLoading()
        this.setData({ sending: false })
        wx.showToast({ title: err.msg || '发布失败', icon: 'none' })
      })
  }
})
