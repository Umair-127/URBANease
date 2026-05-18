const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");

// ← Put your email here
const ADMIN_EMAIL = "khanumair0420@gmail.com";

async function makeAdmin() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to MongoDB");

  const user = await User.findOneAndUpdate(
    { email: ADMIN_EMAIL },
    { role: "admin" },
    { new: true }
  );

  if (!user) {
    console.error(`❌ No user found with email: ${ADMIN_EMAIL}`);
  } else {
    console.log(`✅ Successfully set ${user.name} (${user.email}) as ADMIN`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

makeAdmin().catch((err) => {
  console.error("❌ Error:", err.message);
  process.exit(1);
});
