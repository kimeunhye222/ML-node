import { useEffect } from "react";
import axios from "axios";

function App() {
  const REST_API_KEY = "a58fb0aa3577f8c0bacd2b0ec1779bd0";
  const REDIRECT_URI = "http://localhost:5173/";

  const KAKAO_AUTH_URL = `https://kauth.kakao.com/oauth/authorize?client_id=${REST_API_KEY}&redirect_uri=${REDIRECT_URI}&response_type=code`;

  useEffect(() => {
    const code = new URL(window.location.href).searchParams.get("code");

    console.log("카카오 요청 시작");
    console.log("카카오에서 받아온 code:", code);

    if (code) {
      axios
        .post("http://localhost:4000/oauth/kakao", { code }) // ✅ POST로 전달
        .then((res) => {
          console.log("로그인 성공");
          console.log(res.data);
        })
        .catch((err) => {
          console.log("백엔드 요청 중 에러 발생:", err);
          console.log("에러 데이터:", err.response?.data);
        });
    }
  }, []);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
      }}
    >
      <a href={KAKAO_AUTH_URL}>
        <img
          src="https://developers.kakao.com/tool/resource/static/img/button/login/full/ko/kakao_login_large_narrow.png"
          alt="카카오 로그인"
        />
      </a>
    </div>
  );
}

export default App;
