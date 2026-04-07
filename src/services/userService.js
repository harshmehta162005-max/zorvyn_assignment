const User = require('../models/User');
const bcrypt = require('bcryptjs');

const userService = {
  async createUser(userData) {
    const { username, email, password, role, status } = userData;
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      role,
      status,
    });
    
    // Remove password from returned object
    const userJson = user.toJSON();
    delete userJson.password;
    return userJson;
  },

  async getUserById(id) {
    return await User.findByPk(id);
  },

  async getAllUsers() {
    return await User.findAll({
      attributes: { exclude: ['password'] },
    });
  },

  async updateUser(id, updateData) {
    const user = await User.findByPk(id);
    if (!user) throw new Error('User not found');
    
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    
    await user.update(updateData);
    const userJson = user.toJSON();
    delete userJson.password;
    return userJson;
  },

  async deleteUser(id) {
    const user = await User.findByPk(id);
    if (!user) throw new Error('User not found');
    await user.destroy();
    return { message: 'User deleted successfully' };
  },

  async authenticateUser(email, password) {
    const user = await User.findOne({ where: { email } });
    if (!user) throw new Error('Invalid email or password');
    
    if (user.status === 'Inactive') {
      throw new Error('User account is inactive');
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error('Invalid email or password');
    
    return user;
  }
};

module.exports = userService;