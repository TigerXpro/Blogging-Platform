const { db } = require("../config/database");
const { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  where,
  startAfter
} = require("firebase/firestore");

class Blog {
  constructor(data) {
    this.id = data.id || null;
    this.title = data.title;
    this.content = data.content;
    this.tags = data.tags || [];
    this.author = data.author;
    this.authorEmail = data.authorEmail;
    this.authorDisplayName = data.authorDisplayName;
    this.mediaUrl = data.mediaUrl || null;
    this.mediaType = data.mediaType || null;
    this.likes = data.likes || [];
    this.comments = data.comments || [];
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  // Save blog to Firestore
  async save() {
    try {
      const blogData = {
        title: this.title,
        content: this.content,
        tags: this.tags,
        author: this.author,
        authorEmail: this.authorEmail,
        authorDisplayName: this.authorDisplayName,
        mediaUrl: this.mediaUrl,
        mediaType: this.mediaType,
        likes: this.likes,
        comments: this.comments,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt
      };

      if (this.id) {
        // Update existing
        const blogRef = doc(db, "blogs", this.id);
        await updateDoc(blogRef, blogData);
      } else {
        // Create new
        const blogRef = await addDoc(collection(db, "blogs"), blogData);
        this.id = blogRef.id;
      }
      
      return this;
    } catch (error) {
      throw new Error(`Error saving blog: ${error.message}`);
    }
  }

  // Find blog by ID
  static async findById(id) {
    try {
      const blogRef = doc(db, "blogs", id);
      const blogSnap = await getDoc(blogRef);
      
      if (blogSnap.exists()) {
        return new Blog({ id, ...blogSnap.data() });
      }
      return null;
    } catch (error) {
      throw new Error(`Error finding blog: ${error.message}`);
    }
  }

  // Get all blogs with pagination
  static async findAll(page = 1, limitCount = 10) {
    try {
      const blogsRef = collection(db, "blogs");
      const q = query(
        blogsRef,
        orderBy("createdAt", "desc"),
        limit(limitCount)
      );
      
      const querySnapshot = await getDocs(q);
      const blogs = [];
      
      querySnapshot.forEach((doc) => {
        blogs.push(new Blog({ id: doc.id, ...doc.data() }));
      });
      
      return blogs;
    } catch (error) {
      throw new Error(`Error fetching blogs: ${error.message}`);
    }
  }

  // Find blogs by author
  static async findByAuthor(authorId) {
    try {
      const blogsRef = collection(db, "blogs");
      const q = query(
        blogsRef,
        where("author", "==", authorId),
        orderBy("createdAt", "desc")
      );
      
      const querySnapshot = await getDocs(q);
      const blogs = [];
      
      querySnapshot.forEach((doc) => {
        blogs.push(new Blog({ id: doc.id, ...doc.data() }));
      });
      
      return blogs;
    } catch (error) {
      throw new Error(`Error fetching author blogs: ${error.message}`);
    }
  }

  // Update blog
  async update(updateData) {
    try {
      const blogRef = doc(db, "blogs", this.id);
      const updatedData = {
        ...updateData,
        updatedAt: new Date()
      };
      
      await updateDoc(blogRef, updatedData);
      
      // Update local instance
      Object.assign(this, updatedData);
      return this;
    } catch (error) {
      throw new Error(`Error updating blog: ${error.message}`);
    }
  }

  // Delete blog
  async delete() {
    try {
      const blogRef = doc(db, "blogs", this.id);
      await deleteDoc(blogRef);
      return true;
    } catch (error) {
      throw new Error(`Error deleting blog: ${error.message}`);
    }
  }

  // Add like
  async addLike(userId) {
    try {
      if (!this.likes.includes(userId)) {
        this.likes.push(userId);
        await this.update({ likes: this.likes });
      }
      return this;
    } catch (error) {
      throw new Error(`Error adding like: ${error.message}`);
    }
  }

  // Remove like
  async removeLike(userId) {
    try {
      this.likes = this.likes.filter(id => id !== userId);
      await this.update({ likes: this.likes });
      return this;
    } catch (error) {
      throw new Error(`Error removing like: ${error.message}`);
    }
  }

  // Add comment
  async addComment(comment) {
    try {
      const newComment = {
        id: Date.now().toString(),
        content: comment.content,
        author: comment.author,
        authorEmail: comment.authorEmail,
        authorDisplayName: comment.authorDisplayName,
        createdAt: new Date()
      };
      
      this.comments.push(newComment);
      await this.update({ comments: this.comments });
      return newComment;
    } catch (error) {
      throw new Error(`Error adding comment: ${error.message}`);
    }
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      content: this.content,
      tags: this.tags,
      author: this.author,
      authorEmail: this.authorEmail,
      authorDisplayName: this.authorDisplayName,
      mediaUrl: this.mediaUrl,
      mediaType: this.mediaType,
      likes: this.likes,
      comments: this.comments,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Blog;