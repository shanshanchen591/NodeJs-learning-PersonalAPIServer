const express = require('express');
const router = express.Router();
const storage = require('../storage');

// 获取所有文章
router.get('/', (req, res) => {
  try {
    const posts = storage.getAllPosts();
    res.json({
      success: true,
      count: posts.length,
      data: posts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取文章列表失败'
    });
  }
});

// 获取单个文章
router.get('/:id', (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const post = storage.getPostById(postId);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        error: `文章ID ${postId} 不存在`
      });
    }
    
    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取文章失败'
    });
  }
});

// 创建文章
router.post('/', (req, res) => {
  try {
    const { title, content, authorId } = req.body;
    
    // 验证必填字段
    if (!title || !content || !authorId) {
      return res.status(400).json({
        success: false,
        error: '标题、内容和作者ID为必填项'
      });
    }
    
    // 验证作者是否存在
    const author = storage.getUserById(authorId);
    if (!author) {
      return res.status(404).json({
        success: false,
        error: `作者ID ${authorId} 不存在`
      });
    }
    
    const newPost = storage.createPost({
      title,
      content,
      authorId
    });
    
    res.status(201).json({
      success: true,
      message: '文章创建成功',
      data: newPost
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建文章失败'
    });
  }
});

// 更新文章
router.put('/:id', (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const updates = req.body;
    
    // 如果更新作者ID，验证新作者是否存在
    if (updates.authorId) {
      const newAuthor = storage.getUserById(updates.authorId);
      if (!newAuthor) {
        return res.status(404).json({
          success: false,
          error: `新作者ID ${updates.authorId} 不存在`
        });
      }
    }
    
    const updatedPost = storage.updatePost(postId, updates);
    
    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        error: `文章ID ${postId} 不存在`
      });
    }
    
    res.json({
      success: true,
      message: '文章更新成功',
      data: updatedPost
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新文章失败'
    });
  }
});

// 删除文章
router.delete('/:id', (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    
    const isDeleted = storage.deletePost(postId);
    
    if (!isDeleted) {
      return res.status(404).json({
        success: false,
        error: `文章ID ${postId} 不存在`
      });
    }
    
    res.json({
      success: true,
      message: `文章ID ${postId} 已删除`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '删除文章失败'
    });
  }
});

module.exports = router;