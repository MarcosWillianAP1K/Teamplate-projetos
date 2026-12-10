import React from "react";
import { cn } from "@/shared/lib/utils";
import "./Button.css";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  className,
  ...props
}) => {
  return (
    <button className={cn("button", `button--${variant}`, className)} {...props}>
      {children}
    </button>
  );
};

export default Button;
