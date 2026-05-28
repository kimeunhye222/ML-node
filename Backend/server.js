const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

app.use(cors());

const CLIENT_ID = "네 REST API 키";

app.get("/oauth/kakao", async (req, res) => {

  const code = req.query.code;

  try {

    // access token 요청
    const tokenResponse = await axios.post(
      "https://kauth.kakao.com/oauth/token",
      null,
      {
        params: {
          grant_type: "authorization_code",
          client_id: CLIENT_ID,
          redirect_uri: "http://localhost:5173",
          code,
        },
      }
    );

    const accessToken = tokenResponse.data.access_token;

    // 사용자 정보 요청
    const userResponse = await axios.get(
      "https://kapi.kakao.com/v2/user/me",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    res.json(userResponse.data);

  } catch (error) {
    console.log(error);
    res.status(500).send("로그인 실패");
  }
});

app.listen(4000, () => {
  console.log("서버 실행중");
});