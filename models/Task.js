const { getDB, admin } = require('../config/db');

const TASKS_COLLECTION = 'tasks';

class Task {
  static async create(taskData) {
    const { userId, title, subject, deadline, priority, estimatedHours } = taskData;
    const db = getDB();
    
    const taskRef = await db.collection(TASKS_COLLECTION).add({
      userId,
      title,
      subject,
      deadline: new Date(deadline),
      priority,
      estimatedHours: Number(estimatedHours),
      completed: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { id: taskRef.id, ...taskData, completed: false };
  }

  static async findByUserId(userId) {
    const db = getDB();
    const snapshot = await db.collection(TASKS_COLLECTION)
      .where('userId', '==', userId)
      .orderBy('deadline', 'asc')
      .get();

    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  static async findById(id) {
    const db = getDB();
    const doc = await db.collection(TASKS_COLLECTION).doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }

  static async update(id, updates) {
    const db = getDB();
    await db.collection(TASKS_COLLECTION).doc(id).update({
      ...updates,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const doc = await db.collection(TASKS_COLLECTION).doc(id).get();
    return { id: doc.id, ...doc.data() };
  }

  static async delete(id) {
    const db = getDB();
    await db.collection(TASKS_COLLECTION).doc(id).delete();
    return { message: 'Task deleted successfully' };
  }
}

module.exports = Task;
