const express = require('express');
const router = express.Router();
const storage = require('../storage');

// 获取所有用户
router.get('/', (req, res) => {
     console.log(`[路由追踪] ✅ 命中通用 /api/users 路由`);
  try {
    const users = storage.getAllUsers();
    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取用户列表失败'
    });
  }
});

// 获取单个用户
router.get('/:id', (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = storage.getUserById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `用户ID ${userId} 不存在`
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取用户信息失败'
    });
  }
});

// 创建用户
router.post('/', (req, res) => {
  try {
    const { username, email } = req.body;
    
    // 验证必填字段
    if (!username || !email) {
      return res.status(400).json({
        success: false,
        error: '用户名和邮箱为必填项'
      });
    }
    
    // 检查邮箱是否已存在
    const existingUser = storage.users.find(user => user.email === email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: '邮箱已被注册'
      });
    }
    
    const newUser = storage.createUser({ username, email });
    
    res.status(201).json({
      success: true,
      message: '用户创建成功',
      data: newUser
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建用户失败'
    });
  }
});

// 更新用户
router.put('/:id', (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const updates = req.body;
    
    const updatedUser = storage.updateUser(userId, updates);
    
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        error: `用户ID ${userId} 不存在`
      });
    }
    
    res.json({
      success: true,
      message: '用户更新成功',
      data: updatedUser
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新用户失败'
    });
  }
});

// 删除用户
router.delete('/:id', (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    const isDeleted = storage.deleteUser(userId);
    
    if (!isDeleted) {
      return res.status(404).json({
        success: false,
        error: `用户ID ${userId} 不存在`
      });
    }
    
    res.json({
      success: true,
      message: `用户ID ${userId} 已删除`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '删除用户失败'
    });
  }
});

// 获取用户的所有文章
router.get('/:id/posts', (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    // 验证用户是否存在
    const user = storage.getUserById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `用户ID ${userId} 不存在`
      });
    }
    
    const userPosts = storage.getPostsByUser(userId);
    
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username
      },
      count: userPosts.length,
      data: userPosts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取用户文章失败'
    });
  }
});

module.exports = router;