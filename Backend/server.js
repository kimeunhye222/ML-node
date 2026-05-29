const express = require("express");
const axios = require("axios");
const cors = require("cors");
const qs = require("qs"); 
const mysql = require("mysql2/promise"); 

const app = express();

app.use(cors());
app.use(express.json());

// 🌟 은혜님의 카카오 REST API 키
const CLIENT_ID = "a58fb0aa3577f8c0bacd2b0ec1779bd0"; 

// 🌟 [은혜님의 진짜 학원 외부 돌고래 DB 정보]
const dbConfig = {
  host: "project-db-campus.smhrd.com", 
  port: 3307,                          
  user: "cgi_25K_DA3_p3_2",            
  password: "smhrd2",                // 🔑 은혜님의 진짜 학원 DB 비밀번호를 적어주세요!
  database: "cgi_25K_DA3_p3_2",        
};

// 카카오 로그인 및 은혜님 DB 연동 라우터
app.post("/oauth/kakao", async (req, res) => {
  const code = req.body.code;

  if (!code) {
    return res.status(400).send("카카오 인가 코드가 없습니다!");
  }

  // 데이터베이스 접속
  const connection = await mysql.createConnection(dbConfig);

  try {
    // 1. 카카오 본사에게 토큰(출입증) 요청하기
    const tokenResponse = await axios({
      method: "POST",
      url: "https://kauth.kakao.com/oauth/token",
      headers: {
        "content-type": "application/x-www-form-urlencoded;charset=utf-8",
      },
      data: qs.stringify({
        grant_type: "authorization_code",
        client_id: CLIENT_ID,
        redirect_uri: "http://localhost:5173/", 
        code: code,
      }),
    });

    const accessToken = tokenResponse.data.access_token;

    // 2. 받아온 출입증을 들고 카카오에 진짜 "유저 정보(프로필)" 달라고 요청하기
    const userResponse = await axios.get("https://kapi.kakao.com/v2/user/me", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    // 🌟 [안전장치 탑재 완료!] 카카오가 데이터를 어디에 숨겼든 닉네임과 사진을 무조건 찾아냅니다!
    const kakaoId = String(userResponse.data.id); 
    
    // properties 안에서 먼저 찾고, 없으면 kakao_account 안에서 찾고, 그것도 없으면 임시 이름 부여!
    const nickname = userResponse.data.properties?.nickname || 
                     userResponse.data.kakao_account?.profile?.nickname || 
                     `카카오유저_${kakaoId}`;
                     
    const profileImage = userResponse.data.properties?.profile_image || 
                         userResponse.data.kakao_account?.profile?.profile_image_url || 
                         "";
    
    const email = userResponse.data.kakao_account?.email || `${kakaoId}@kakao.com`;

    console.log(`👤 학원 DB 서버 연동 중... 현재 로그인 성공 유저: ${nickname}`);

    // 🔍 [1단계 검사] 9번 users 테이블에 이 사용자가 이미 있는지 확인!
    const [existingUser] = await connection.execute(
      "SELECT * FROM users WHERE kakao_id = ?",
      [kakaoId]
    );

    if (existingUser.length === 0) {
      // 🆕 [2단계 첫 로그인] 신규 유저 등록!
      console.log("🆕 신규 카카오 유저 발견! 학원 DB 테이블에 등록합니다.");
      
      await connection.execute(
        "INSERT INTO users (user_id, email, password, nickname, role, kakao_id, profile_image) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [kakaoId, email, "kakao_authenticated", nickname, "USER", kakaoId, profileImage]
      );
    } else {
      // 🏠 [3단계 기존 회원] 프로필 정보만 최신화!
      console.log("🏠 기존 카카오 회원 발견! 프로필 정보를 최신화합니다.");
      
      await connection.execute(
        "UPDATE users SET nickname = ?, profile_image = ? WHERE kakao_id = ?",
        [nickname, profileImage, kakaoId]
      );
    }

    // 최종 유저 정보 재확인
    const [finalUser] = await connection.execute(
      "SELECT * FROM users WHERE kakao_id = ?",
      [kakaoId]
    );

    // DB 문 닫아주기
    await connection.end();

    // 3. 리액트로 대성공 결과 전송!
    res.json({
      message: "은혜님 학원 DB 연동 및 로그인 대성공! 🎉",
      user: finalUser[0]
    });

  } catch (error) {
    console.error("❌ 백엔드 진짜 에러 원인:");
    if (error.response) {
      console.error(error.response.data); 
    } else {
      console.error(error.message);
    }
    if (connection) await connection.end();
    res.status(500).send("로그인 및 DB 저장 실패");
  }
});

app.listen(4000, () => {
  console.log("🚀 4000번 백엔드 서버 정상 실행 중!");
});