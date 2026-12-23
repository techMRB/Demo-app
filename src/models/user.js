import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";

const profileImageSchema = new Schema({
  original: { type: String, default: null },
  mobile: { type: String, default: null },
  tablet: { type: String, default: null },
  laptop: { type: String, default: null },
  desktop: { type: String, default: null },

}, { _id: false });

const userSchema = new Schema(
  {
    userName: {
      type: String,
      required: true,
      minLength: [3, "User name must be at least 3 characters long"],
    },
    userContact: {
      type: String,
      required: true,
      match: [/^\d{10}$/, "Please enter a valid phone number"],
      // match: [/^(\+\d{1,3}[- ]?)?\d{10}$/, "Please enter a valid phone number"],
      unique: true,
      minLength: [10, "Phone number must be at least 10 digits long"],
    },
    userEmail: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, "Please enter a valid email address"],
    },
    userPassword: {
      type: String,
      required: true,
      minLength: [6, "Password must be at least 6 characters long"],
      select: false,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    userRole: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: true,
      index: true,
    },
    profileImage: {
      type: profileImageSchema,
      default: {},
    },
    refreshToken: {
      type: String,
      default: null,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    lastActivity: {
      type: Date,
      default: null,
      select: false,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("userPassword")) return;
  this.userPassword = await bcrypt.hash(this.userPassword, 10);
});

// Helper: does this user already have a profile image?
userSchema.methods.hasProfileImage = function () {
  return Boolean(this.profileImage && this.profileImage.original);
}

userSchema.methods.comparePassword = function (entered) {
  return bcrypt.compare(entered, this.userPassword);
};

userSchema.methods.invalidateSessions = function () {
  this.tokenVersion += 1;
  return this.save();
};

userSchema.methods.toSafeJSON = function () {
  const roleIsPopulated =
    this.userRole && typeof this.userRole === "object" && this.userRole.name;
  const permissionKeys =
    roleIsPopulated && Array.isArray(this.userRole.permissions)
      ? this.userRole.permissions.map((p) =>
        typeof p === "object" ? p.key : p,
      )
      : [];
  return {
    id: this._id,
    name: this.userName,
    email: this.userEmail,
    contact: this.userContact,
    role: roleIsPopulated ? this.userRole.name : this.userRole,
    permissions: permissionKeys,
    isVerified: this.isVerified,
    profileImage: this.profileImage, 
  };
};

const User = mongoose.model("User", userSchema);

export default User;