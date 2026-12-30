const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userRepository = require("../repositories/userRepository");
const { AppError } = require("../utils/AppError");

const HASH_ROUNDS = 10;
// Compared against when the email is unknown, so both cases take the same time.
const UNKNOWN_USER_HASH = bcrypt.hashSync("unknown-user", HASH_ROUNDS);

const publicUser = ({ _id, name, email, role, createdAt }) => ({ _id, name, email, role, createdAt });

class AuthService {
  hashPassword(password) { return bcrypt.hash(password, HASH_ROUNDS); }

  issue(user) {
    const token = jwt.sign({ sub: String(user._id), role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
    return { token, user: publicUser(user) };
  }

  /** New accounts are read-only viewers until an admin changes their role. */
  async signup({ name, email, password }) {
    const passwordHash = await this.hashPassword(password);
    try {
      return this.issue(await userRepository.create({ name, email, passwordHash, role: "viewer" }));
    } catch (error) {
      if (error.code === 11000) throw new AppError("An account with this email already exists", 409);
      throw error;
    }
  }

  async login({ email, password }) {
    const user = await userRepository.findByEmailWithPassword(email);
    const matches = await bcrypt.compare(password, user?.passwordHash || UNKNOWN_USER_HASH);
    if (!user || !matches) throw new AppError("Email or password is incorrect", 401);
    return this.issue(user);
  }

  /** Loads the user on every check, so a role change applies immediately. */
  async verifyToken(token) {
    let claims;
    try {
      claims = jwt.verify(token || "", process.env.JWT_SECRET, { algorithms: ["HS256"] });
    } catch (_) {
      throw new AppError("Invalid or expired token", 401);
    }
    const user = /^[0-9a-f]{24}$/i.test(claims.sub) && (await userRepository.findById(claims.sub));
    if (!user) throw new AppError("Invalid or expired token", 401);
    return { user: publicUser(user), expiresAt: claims.exp * 1000 };
  }

  async listUsers(query) {
    const { items, total } = await userRepository.findPage(query);
    return { items: items.map(publicUser), total };
  }

  async updateRole(actingUser, id, role) {
    if (String(actingUser._id) === id) throw new AppError("You cannot change your own role", 400);
    const user = await userRepository.updateRole(id, role);
    if (!user) throw new AppError("User not found", 404);
    return publicUser(user);
  }
}
module.exports = new AuthService();
