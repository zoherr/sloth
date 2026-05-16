import jwt from "jsonwebtoken";

import ENV from "../config/env.config.js";

export const generateToken = (id) => {
  return jwt.sign({ id }, ENV.JWT_SECRET, {
    expiresIn: "7d",
  });
};