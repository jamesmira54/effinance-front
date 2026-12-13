import React from "react";
import { Metadata } from "next";
import SignIn from "@/screens/auth/SignIn";

export const metadata: Metadata = {
  title: "Sign-In | Efinas",
};

const LoginPage = async ({ searchParams }: { searchParams: Promise<{ redirect?: string | string[] }> }) => {
  const { redirect } = await searchParams;
  return (
    <SignIn redirect={typeof redirect === "string" ? redirect : undefined}/>
  );
};

export default LoginPage;

