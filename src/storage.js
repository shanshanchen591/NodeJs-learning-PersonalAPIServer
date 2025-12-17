// 内存存储实现（模拟数据库）
const storage = {
  users: [
    {
      id: 1,
      username: 'admin',
      email: 'admin@example.com',
      createdAt: new Date().toISOString()
    }
  ],
  posts: [
    {
      id: 1,
      title: '欢迎来到我的博客',
      content: '这是我的第一篇博客文章',
      authorId: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  currentUserId: 2,
  currentPostId: 2,

  // 用户CRUD操作
  getAllUsers() {
    return this.users.map(({ password, ...user }) => user); // 排除密码字段
  },

  getUserById(id) {
    return this.users.find(user => user.id === id);
  },

  createUser(userData) {
    const newUser = {
      id: this.currentUserId++,
      ...userData,
      createdAt: new Date().toISOString()
    };
    this.users.push(newUser);
    return { id: newUser.id, ...newUser };
  },

  updateUser(id, updates) {
    const index = this.users.findIndex(user => user.id === id);
    if (index === -1) return null;
    
    this.users[index] = {
      ...this.users[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    return this.users[index];
  },

  deleteUser(id) {
    const index = this.users.findIndex(user => user.id === id);
    if (index === -1) return false;
    
    // 删除用户相关的文章
    this.posts = this.posts.filter(post => post.authorId !== id);
    this.users.splice(index, 1);
    return true;
  },

  // 博客文章CRUD操作
  getAllPosts() {
    return this.posts.map(post => ({
      ...post,
      author: this.getUserById(post.authorId)?.username || '未知作者'
    }));
  },

  getPostById(id) {
    const post = this.posts.find(post => post.id === id);
    if (!post) return null;
    
    return {
      ...post,
      author: this.getUserById(post.authorId)?.username || '未知作者'
    };
  },

  getPostsByUser(userId) {
    return this.posts
      .filter(post => post.authorId === userId)
      .map(post => ({
        ...post,
        author: this.getUserById(post.authorId)?.username || '未知作者'
      }));
  },

  createPost(postData) {
    const newPost = {
      id: this.currentPostId++,
      ...postData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.posts.push(newPost);
    return newPost;
  },

  updatePost(id, updates) {
    const index = this.posts.findIndex(post => post.id === id);
    if (index === -1) return null;
    
    this.posts[index] = {
      ...this.posts[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    return this.posts[index];
  },

  deletePost(id) {
    const index = this.posts.findIndex(post => post.id === id);
    if (index === -1) return false;
    
    this.posts.splice(index, 1);
    return true;
  }
};

module.exports = storage;