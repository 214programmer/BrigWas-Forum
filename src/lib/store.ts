export interface Category {
  id: string;
  title: string;
  description: string;
  type: string;
  order: number;
}

export interface Topic {
  id: string;
  categoryId: string;
  title: string;
  authorId: string;
  authorUsername: string;
  createdAt: number;
  views: number;
  repliesAmount: number;
  lastReplyAt: number;
}

export interface Post {
  id: string;
  topicId: string;
  content: string;
  authorId: string;
  authorUsername: string;
  authorRole: string;
  createdAt: number;
  likes: string[];
}

export interface UserProfile {
  id: string;
  email: string;
  password?: string;
  username: string;
  role: 'citizen' | 'deputy' | 'leader' | 'admin_1' | 'admin_2' | 'admin_3' | 'deputy_superadmin' | 'superadmin';
  factionId?: string | null;
}

const STORAGE_KEY = 'brigwas_db';

interface DB {
  categories: Category[];
  topics: Topic[];
  posts: Post[];
  users: UserProfile[];
}

const initialDB: DB = {
  categories: [
    { id: '1', title: 'Новости проекта', description: 'Официальные новости и обновления', type: 'main', order: 1 },
    { id: '2', title: 'Общение', description: 'Свободное общение на любые темы', type: 'discussions', order: 2 },
    { id: '3', title: 'Жалобы', description: 'Жалобы на игроков и администрацию', type: 'faction', order: 3 },
  ],
  topics: [],
  posts: [],
  users: []
};

function getDB(): DB {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {}
  return initialDB;
}

function saveDB(db: DB) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export const store = {
  db: getDB(),
  
  save() {
    saveDB(this.db);
  },

  // USERS
  getUsers() { return this.db.users; },
  getUser(id: string) { return this.db.users.find(u => u.id === id); },
  saveUser(user: UserProfile) {
    const index = this.db.users.findIndex(u => u.id === user.id);
    if (index >= 0) this.db.users[index] = user;
    else this.db.users.push(user);
    this.save();
  },

  // CATEGORIES  
  getCategories() {
    return [...this.db.categories].sort((a, b) => a.order - b.order);
  },
  getCategory(id: string) { return this.db.categories.find(c => c.id === id); },

  // TOPICS
  getTopics(categoryId?: string) {
    let t = this.db.topics;
    if (categoryId) t = t.filter(x => x.categoryId === categoryId);
    return [...t].sort((a, b) => b.lastReplyAt - a.lastReplyAt);
  },
  getTopic(id: string) { return this.db.topics.find(t => t.id === id); },
  createTopic(topic: Topic) {
    this.db.topics.push(topic);
    this.save();
  },
  updateTopic(id: string, updates: Partial<Topic>) {
    const t = this.getTopic(id);
    if (t) Object.assign(t, updates);
    this.save();
  },
  deleteTopic(id: string) {
    this.db.topics = this.db.topics.filter(t => t.id !== id);
    this.db.posts = this.db.posts.filter(p => p.topicId !== id);
    this.save();
  },

  // POSTS
  getPosts(topicId: string) {
    return this.db.posts.filter(p => p.topicId === topicId).sort((a, b) => a.createdAt - b.createdAt);
  },
  createPost(post: Post) {
    this.db.posts.push(post);
    this.save();
  },
  deletePost(id: string) {
    this.db.posts = this.db.posts.filter(p => p.id !== id);
    this.save();
  },
  likePost(id: string, userId: string) {
    const post = this.db.posts.find(p => p.id === id);
    if (post) {
      if (!post.likes) post.likes = [];
      if (!post.likes.includes(userId)) post.likes.push(userId);
      else post.likes = post.likes.filter(u => u !== userId);
      this.save();
    }
  }
};
