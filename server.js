const http = require('http')
const { v4: uuidv4 } = require('uuid')
const headers = require('./headers')
const errorHandle = require('./errorHandle')
const todos = []

const reqListener = (req, res) => {
    const headers = {
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, Content-Length, X-Requested-With',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'PATCH, POST, GET,OPTIONS,DELETE',
        'Content-Type': 'application/json'
    }
    let body = ''
    req.on('data', chunk => {
        body += chunk
    })
    if (req.url === '/todos' && req.method === 'GET') {
        res.writeHead(200, headers)
        res.write(JSON.stringify({
            'status': 'success',
            'data': todos
        }))
        res.end()
    } else if (req.url === '/todos' && req.method === 'POST') {
        req.on('end', () => {
            try {
                const label = JSON.parse(body).label
                if (label.trim() !== '') {
                    const newTodo = {
                        id: uuidv4(),
                        label: label
                    }
                    todos.push(newTodo)
                    res.writeHead(200, headers)
                    res.write(JSON.stringify({
                        'status': 'success',
                        'data': todos
                    }))
                    res.end()
                } else {
                    errorHandle(res)
                }
            } catch (err) {
                errorHandle(res)
            }
        })
    } else if (req.url === '/todos' && req.method === 'DELETE') {
        todos.length = 0
        res.writeHead(200, headers)
        res.write(JSON.stringify({
            'status': 'success',
            'data': todos
        }))
        res.end()
    } else if (req.url.startsWith('/todos/') && req.method === 'DELETE') {
        const id = req.url.split('/').pop()
        const index = todos.findIndex(todo => todo.id === id)
        if (index !== -1) {
            todos.splice(index, 1)
            res.writeHead(200, headers)
            res.write(JSON.stringify({
                'status': 'success',
                'data': todos
            }))
            res.end()
        } else {
            errorHandle(res)
        }
    } else if (req.url.startsWith('/todos/') && req.method === 'PATCH') {
        req.on('end', () => {
            try {
                const id = req.url.split('/').pop()
                const index = todos.findIndex(todo => todo.id === id)
                const label = JSON.parse(body).label
                if (todos !== undefined && index !== -1 && label.trim() !== '') {
                    todos[index].label = label
                    res.writeHead(200, headers)
                    res.write(JSON.stringify({
                        'status': 'success',
                        'data': todos
                    }))
                    res.end()
                } else {
                    errorHandle(res)
                }
            } catch (err) {
                errorHandle(res)
            }
        })
    } else if (req.method === 'OPTIONS') {
        res.writeHead(200, headers)
        res.end()
    } else {
        res.writeHead(404, headers)
        res.write(JSON.stringify({
            'status': false,
            'message': 'Route not found'
        }))
        res.end()
    }

}
const server = http.createServer(reqListener)
server.listen(process.env.PORT || 3030)