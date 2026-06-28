import axios from "axios";
import { getOAuth2Client } from "../utils/googleConfig.js";
import UserModel from "../models/User.js";
import { generateToken } from "../utils/jwt.js";

const googleLogin = async (req, res) => {
  try {
    const { code } = req.body;
    const oauth2Client = getOAuth2Client();

    if (!oauth2Client) {
      return res.status(503).json({
        message: "Google login is not configured on the server",
      });
    }

    const googleRes = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(googleRes.tokens);

    const userRes = await axios.get(
      `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${googleRes.tokens.access_token}`,
    );
    const { email, name } = userRes.data;

    let user = await UserModel.findOne({ email });
    if (!user) {
      user = await UserModel.create({ name, email, authProvider: "google" });
    }

    const token = generateToken(user);
    return res.status(200).json({
      message: "success",
      token,
      user,
    });
  } catch (error) {
    console.error("Error during Google login:", error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

export default googleLogin;
