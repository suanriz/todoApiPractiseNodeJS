const headers = require('./headers')

const errorHandle = (res) => {
    res.writeHead(400, headers)
    res.write(JSON.stringify({
        'status': false,
        'message': '欄位填寫異常，或輸入 ID 不存在'
    }))
    res.end()
}

module.exports = errorHandle