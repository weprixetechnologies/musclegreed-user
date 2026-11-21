"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

const MemberAuthContext = createContext(null);

export function MemberAuthProvider({ children }) {
  const [member, setMember] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem("mg_member_token");
      const savedUser = localStorage.getItem("mg_member_user");
      if (savedToken && savedUser) {
        setToken(savedToken);
        setMember(JSON.parse(savedUser));
      }
    } catch (err) {
      console.warn("Could not load stored member session:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loginMember = (userObj, authToken) => {
    setMember(userObj);
    setToken(authToken);
    try {
      localStorage.setItem("mg_member_token", authToken);
      localStorage.setItem("mg_member_user", JSON.stringify(userObj));
      localStorage.setItem("mg_user_phone", userObj.phone || "");
      localStorage.setItem("mg_user_name", userObj.name || "");
    } catch (e) {}
  };

  const logoutMember = () => {
    setMember(null);
    setToken(null);
    try {
      localStorage.removeItem("mg_member_token");
      localStorage.removeItem("mg_member_user");
    } catch (e) {}
  };

  return (
    <MemberAuthContext.Provider
      value={{
        member,
        token,
        loading,
        isLoggedIn: Boolean(token && member),
        loginMember,
        logoutMember,
      }}
    >
      {children}
    </MemberAuthContext.Provider>
  );
}

export function useMemberAuth() {
  const context = useContext(MemberAuthContext);
  if (!context) {
    // Graceful fallback if rendered outside provider
    return {
      member: null,
      token: null,
      loading: false,
      isLoggedIn: false,
      loginMember: () => {},
      logoutMember: () => {},
    };
  }
  return context;
}
