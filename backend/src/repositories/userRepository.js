const User = require("./models/User");

class UserRepository {
  create(data) { return User.create(data); }
  findById(id) { return User.findById(id).lean(); }
  findByEmailWithPassword(email) { return User.findOne({ email }).select("+passwordHash").lean(); }
  async findPage({ page, limit }) {
    const [items, total] = await Promise.all([
      User.find().sort({ createdAt: 1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments()
    ]);
    return { items, total };
  }
  async updateRole(id, role) {
    await User.updateOne({ _id: id }, { $set: { role } }, { runValidators: true });
    return this.findById(id);
  }
}
module.exports = new UserRepository();
