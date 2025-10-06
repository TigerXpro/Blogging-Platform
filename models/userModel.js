const { db } = require("../config/database");
const { collection, doc, getDoc, setDoc, updateDoc, deleteDoc } = require("firebase/firestore");

class User {
  constructor(data) {
    this.uid = data.uid;
    this.email = data.email;
    this.displayName = data.displayName;
    this.bio = data.bio || '';
    this.location = data.location || '';
    this.website = data.website || '';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  // Save user to Firestore
  async save() {
    try {
      const userRef = doc(db, "users", this.uid);
      await setDoc(userRef, {
        email: this.email,
        displayName: this.displayName,
        bio: this.bio,
        location: this.location,
        website: this.website,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt
      });
      return this;
    } catch (error) {
      throw new Error(`Error saving user: ${error.message}`);
    }
  }

  // Find user by ID
  static async findById(uid) {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        return new User({ uid, ...userSnap.data() });
      }
      return null;
    } catch (error) {
      throw new Error(`Error finding user: ${error.message}`);
    }
  }

  // Update user
  async update(updateData) {
    try {
      const userRef = doc(db, "users", this.uid);
      const updatedData = {
        ...updateData,
        updatedAt: new Date()
      };
      
      await updateDoc(userRef, updatedData);
      
      // Update local instance
      Object.assign(this, updatedData);
      return this;
    } catch (error) {
      throw new Error(`Error updating user: ${error.message}`);
    }
  }

  // Delete user
  async delete() {
    try {
      const userRef = doc(db, "users", this.uid);
      await deleteDoc(userRef);
      return true;
    } catch (error) {
      throw new Error(`Error deleting user: ${error.message}`);
    }
  }

  // Convert to JSON (remove sensitive data)
  toJSON() {
    return {
      uid: this.uid,
      email: this.email,
      displayName: this.displayName,
      bio: this.bio,
      location: this.location,
      website: this.website,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = User;