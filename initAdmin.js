require("dotenv").config();
const bcrypt = require("bcrypt");
const User = require("./models/User");

const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

async function createAdmin() {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ username: ADMIN_USERNAME });
    if (existingAdmin) {
      console.log("Admin user already exists");
      return;
    }

    // Hash the admin password
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

    // Create admin user
    const adminUser = new User({
      username: ADMIN_USERNAME,
      password: hashedPassword,
      roles: ["Admin"],
      active: true,
    });

    await adminUser.save();

    console.log("Admin user created successfully!");
  } catch (err) {
    console.error("Error creating admin user:", err);
  }
}

module.exports = createAdmin;
