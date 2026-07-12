const mongoose = require("mongoose");
const TeamRole = require("../src/model/TeamRole");
const { OLD_TO_NEW_PERMISSIONS } = require("../src/config/permissions");

require("dotenv").config();

async function migratePermissions() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to database");

    const roles = await TeamRole.find({});
    console.log(`Found ${roles.length} team roles`);

    let updatedCount = 0;

    for (const role of roles) {
      const oldPermissions = role.permissions;
      const original = [...oldPermissions];

      const newPermissions = oldPermissions.map((p) => OLD_TO_NEW_PERMISSIONS[p] || p);

      if (JSON.stringify(original) !== JSON.stringify(newPermissions)) {
        role.permissions = newPermissions;
        await role.save();
        updatedCount++;
        console.log(`  Updated role "${role.name}": [${original}] → [${newPermissions}]`);
      }
    }

    console.log(`\nMigration complete: ${updatedCount} roles updated`);
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migratePermissions();
