"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var http_1 = require("http");
var url_1 = require("url");
var next_1 = __importDefault(require("next"));
var socket_io_1 = require("socket.io");
var dev = process.env.NODE_ENV !== 'production';
var hostname = 'localhost';
var port = parseInt(process.env.PORT || '3000', 10);
var app = (0, next_1.default)({ dev: dev, hostname: hostname, port: port });
var handle = app.getRequestHandler();
app.prepare().then(function () {
    var httpServer = (0, http_1.createServer)(function (req, res) {
        try {
            var parsedUrl = (0, url_1.parse)(req.url || '', true);
            handle(req, res, parsedUrl);
        }
        catch (err) {
            console.error('Error occurred handling', req.url, err);
            res.statusCode = 500;
            res.end('internal server error');
        }
    });
    var io = new socket_io_1.Server(httpServer);
    // Expose io to global scope for API routes to use if needed
    global.io = io;
    io.on('connection', function (socket) {
        console.log('A user connected:', socket.id);
        socket.on('join_board', function (boardId) {
            socket.join("board-".concat(boardId));
            console.log("Socket ".concat(socket.id, " joined board board-").concat(boardId));
        });
        socket.on('disconnect', function () {
            console.log('User disconnected:', socket.id);
        });
    });
    httpServer
        .once('error', function (err) {
        console.error(err);
        process.exit(1);
    })
        .listen(port, function () {
        console.log("> Ready on http://".concat(hostname, ":").concat(port));
    });
});
