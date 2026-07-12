const mongoose = require("mongoose");
const Role = require("../src/model/Role");
const User = require("../src/model/User");
const TeamRole = require("../src/model/TeamRole");
const Agency = require("../src/model/Agency");
const BUILT_IN_ROLES = require("../src/config/builtInRoles");

require("dotenv").config();

async function seedSystemRoles() {
  const systemDefs = [
    {
      key: "admin",
      name: "Admin",
      permissions: BUILT_IN_ROLES.admin.permissions,
      scope: "global",
    },
    {
      key: "merchant",
      name: "Merchant",
      permissions: BUILT_IN_ROLES.merchant.permissions,
      scope: "global",
    },
    {
      key: "customer",
      name: "Customer",
      permissions: BUILT_IN_ROLES.customer.permissions,
      scope: "global",
    },
  ];

  for (const [type, perms] of Object.entries(BUILT_IN_ROLES.agency.permissions)) {
    systemDefs.push({
      key: `agency.${type.toLowerCase()}`,
      name: `Agency ${type}`,
      permissions: perms,
      scope: "agency",
    });
  }

  for (const def of systemDefs) {
    await Role.findOneAndUpdate(
      { key: def.key },
      { ...def, isSystem: true, isEditable: false },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  return systemDefs.length;
}

async function migrateUsers() {
  const users = await User.find({ roleId: null });
  const systemRoleCache = {};
  const teamRoleToRole = {};
  const creatorCache = {};

  async function getSystemRole(key) {
    if (!systemRoleCache[key]) {
      systemRoleCache[key] = await Role.findOne({ key });
    }
    return systemRoleCache[key];
  }

  async function getCreator(id) {
    if (!creatorCache[id]) {
      creatorCache[id] = await User.findById(id).lean();
    }
    return creatorCache[id];
  }

  let migrated = 0;
  let teamRolesConverted = 0;

  for (const user of users) {
    let role = null;

    if (["admin", "customer", "merchant"].includes(user.role)) {
      role = await getSystemRole(user.role);
    } else if (user.role === "agency") {
      const agency = await Agency.findById(user.profile).lean();
      const agencyType = agency ? agency.agencyType : "Recruiting";
      role = await getSystemRole(`agency.${agencyType.toLowerCase()}`);
    } else if (user.role === "agency_employee" || user.role === "admin_employee") {
      if (user.teamRole) {
        if (!teamRoleToRole[user.teamRole.toString()]) {
          const tr = await TeamRole.findById(user.teamRole).lean();
          if (tr) {
            let orgId = null;
            if (user.createdBy) {
              const creator = await getCreator(user.createdBy);
              if (creator && creator.profileType === "Agency" && creator.profile) {
                orgId = creator.profile;
              }
            }
            const customRole = new Role({
              key: `custom:${new mongoose.Types.ObjectId().toString()}`,
              name: tr.name,
              permissions: tr.permissions || [],
              isSystem: false,
              isEditable: true,
              scope: orgId ? "agency" : "global",
              orgId,
              createdBy: user.createdBy || undefined,
            });
            await customRole.save();
            teamRoleToRole[user.teamRole.toString()] = customRole._id;
            teamRolesConverted++;
          }
        }
        const mapped = teamRoleToRole[user.teamRole.toString()];
        if (mapped) {
          role = await Role.findById(mapped);
        }
      }
    }

    if (!role) {
      console.warn(`  Skipping user ${user._id} (role="${user.role}"): no matching Role found.`);
      continue;
    }

    user.roleId = role._id;
    user.tokenVersion = 0;
    user.refreshTokenId = null;
    await user.save();
    migrated++;
  }

  return { migrated, teamRolesConverted };
}

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to database");

    const systemCount = await seedSystemRoles();
    console.log(`Seeded ${systemCount} system roles`);

    const { migrated, teamRolesConverted } = await migrateUsers();
    console.log(`Migrated ${migrated} users`);
    console.log(`Converted ${teamRolesConverted} team roles into custom Roles`);

    console.log("Migration complete");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

run();
