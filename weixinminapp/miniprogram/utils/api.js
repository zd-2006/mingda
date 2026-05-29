const BASE = 'http://localhost:8081'

function queryString(obj) {
  return Object.keys(obj)
    .filter(k => obj[k] !== undefined && obj[k] !== null && obj[k] !== '')
    .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(obj[k]))
    .join('&')
}

function get(path, data) {
  const token = wx.getStorageSync('token')
  const sep = path.includes('?') ? '&' : '?'
  return new Promise((resolve, reject) => {
    wx.request({
      url: data ? `${BASE}${path}${sep}${queryString(data)}` : `${BASE}${path}`,
      method: 'GET',
      header: token ? { token } : {},
      success: res => {
        console.log('[GET]', path, res.data)
        if (res.data && res.data.code === 1) {
          resolve(res.data.data)
        } else {
          reject(res.data || { msg: '请求失败' })
        }
      },
      fail: err => {
        console.log('[GET FAIL]', path, err)
        reject({ msg: '网络异常' })
      }
    })
  })
}

function post(path, data) {
  const token = wx.getStorageSync('token')
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE}${path}`,
      method: 'POST',
      header: token ? { 'content-type': 'application/json', token } : { 'content-type': 'application/json' },
      data,
      success: res => {
        console.log('[POST]', path, res.data)
        if (res.data && res.data.code === 1) {
          resolve(res.data.data)
        } else {
          reject(res.data || { msg: '请求失败' })
        }
      },
      fail: err => {
        console.log('[POST FAIL]', path, err)
        reject({ msg: '网络异常' })
      }
    })
  })
}

module.exports = { get, post, BASE }
