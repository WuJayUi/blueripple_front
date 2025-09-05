import React, { useState } from "react";
import "./Login.css";

function Login() {
  const [formData, setFormData] = useState({
    userName: "",
    userPassword: "",
    birthDay: "",
    phoneNumber: "",
    adress: "",
  });

  const [users, setUsers] = useState([]);
  const [result, setResult] = useState("");
  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSetUser = async () => {
    console.log("API_BASE_URL = ", API_BASE_URL);

    try {
      const response = await fetch(`${API_BASE_URL}/front/setUserInfo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.text();
      setResult(data);
    } catch (err) {
      console.error(err);
      setResult("建立帳號失敗");
    }
  };

  const handleGetAllUser = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/front/getAllUser`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
    
      });
      const data = await response.json();
      setUsers(data.allUsers);  
    } catch (err) {
      console.error(err);
      setResult("取得失敗");
    }
  };

  return (
    <div className="login-container">
      <h1>使用者管理</h1>

      <div className="form-group">
        <input
          type="text"
          name="userName"
          placeholder="姓名"
          value={formData.userName}
          onChange={handleChange}
        />
        <input
          type="password"
          name="userPassword"
          placeholder="密碼"
          value={formData.userPassword}
          onChange={handleChange}
        />
        <input
          type="text"
          name="birthDay"
          placeholder="生日 (yyyymmdd)"
          value={formData.birthDay}
          onChange={handleChange}
        />
        <input
          type="text"
          name="phoneNumber"
          placeholder="電話"
          value={formData.phoneNumber}
          onChange={handleChange}
        />
        <input
          type="text"
          name="adress"
          placeholder="地址"
          value={formData.adress}
          onChange={handleChange}
        />
        <button onClick={handleSetUser}>建立帳號</button>
      </div>

      {result && <p className="result">{result}</p>}

      <button onClick={handleGetAllUser}>取得所有帳號</button>

      {users.length > 0 && (
        <table className="user-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>姓名</th>
              <th>密碼</th>
              <th>生日</th>
              <th>電話</th>
              <th>地址</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.userName}</td>
                <td>{u.userPassword}</td>
                <td>{u.birthDay}</td>
                <td>{u.phoneNumber}</td>
                <td>{u.adress}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Login;
