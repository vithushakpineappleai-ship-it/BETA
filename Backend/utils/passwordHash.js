const bcrypt = require('bcryptjs');

const hashPassword = async (password) => {
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  return hashedPassword;
};

const comparePassword = async (enteredPassword, storedPassword) => {
  const isMatch = await bcrypt.compare(enteredPassword, storedPassword);
  return isMatch;
};

module.exports = {
  hashPassword,
  comparePassword
};