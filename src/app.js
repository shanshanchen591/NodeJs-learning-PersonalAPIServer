// the main code for express application
 const express = require("express");
 const userRoutes = require("./routes/users");
 const postRoutes = require("./routes/posts");
 

 const app = express();
 const PORT = process.env.PORT || 3000;

 //中间件
 app.use(express.json());//解析JSON请求体
 app.use(express.urlencoded({extended : true}))


 //日志中间件
//  app.use((req, res, next)=>{
//     console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`)
//     next();
//  })

// 修改现有的日志中间件
app.use((req, res, next) => {
     console.log(`[路由追踪] 请求进入: ${req.method} ${req.originalUrl}`);
  const start = Date.now();
  
  // 保存原始的send方法
  const originalSend = res.send;
  const originalJson = res.json;
  
  // 拦截send方法以记录状态码
  res.send = function(body) {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url} - Status: ${res.statusCode}`);
    return originalSend.call(this, body);
  };
  
  res.json = function(body) {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url} - Status: ${res.statusCode}`);
    return originalJson.call(this, body);
  };
  
  // 监听finish事件
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
  });
  
  next();
});

 //路由
 app.use("/api/users", userRoutes);
 app.use("/api/posts", postRoutes);

 //健康检查端点
 app.get("/api/health",(req, res) =>{
    res.json({
        status: "ok",
        timestamp: new Date().toISOString,
        service: "Personal API Server"
    })
 })

 //根路径
app.get("/", (req, res)=>{
    res.json({
        message: "欢迎是使用个人API服务器",
        endpoints :{
            users: "/api/users",
            posts: "/api/posts",
            health :"/api/health"
        },
        documentation: "请使用Postman测试API端点"
    })
})

//404处理
app.use((req, res)=>{
    res.status(404).json({
        error: "端点未找到",
        path: req.url,
        method: req.method
    })
})

//错误处理中间件
app.use((err, req, res, next)=>{
    console.error(err.stack);
    res.status(500).json({
        error: "服务器内部错误",
        message: process.env.MODE_ENV === "development" ? err.message : "未知错误"
    })
})

//启动服务器
if(require.main === module){
     app.listen(PORT, () => {
    console.log(`
    🚀 服务器已启动！
    📍 本地地址: http://localhost:${PORT}
    📍 网络地址: http://${require('os').networkInterfaces().eth0?.[0]?.address || '127.0.0.1'}:${PORT}
    
    可用的端点：
    👤 用户管理: http://localhost:${PORT}/api/users
    📝 博客文章: http://localhost:${PORT}/api/posts
    ❤️  健康检查: http://localhost:${PORT}/api/health
    
    使用Postman测试时，请设置Content-Type: application/json
    `);
  });
}


module.exports = app;