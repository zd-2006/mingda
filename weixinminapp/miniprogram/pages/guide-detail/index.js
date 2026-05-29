const { get } = require('../../utils/api')

Page({
  data: {
    guide: null,
    loading: true
  },

  onLoad(opt) {
    const id = opt.id
    get('/guide/' + id)
      .then(data => {
        this.setData({ guide: data, loading: false })
      })
      .catch(() => {
        // fallback
        this.setData({
          guide: {
            id: id,
            title: '指南详情',
            content: '暂无内容',
            createTime: ''
          },
          loading: false
        })
      })
  }
})
