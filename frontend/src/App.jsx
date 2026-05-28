function App() {

  const JAVASCRIPT_KEY = "ceb6db35d0306fd452eee6604b2d9327";

  const REDIRECT_URI = "http://localhost:5173";

  const KAKAO_AUTH_URL =
    `https://kauth.kakao.com/oauth/authorize?client_id=${JAVASCRIPT_KEY}&redirect_uri=${REDIRECT_URI}&response_type=code`;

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