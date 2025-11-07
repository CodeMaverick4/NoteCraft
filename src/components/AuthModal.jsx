import React, { useState, useEffect } from "react";
import { FaLock, FaEnvelope, FaUser, FaTimes, FaEye, FaEyeSlash, FaCheckCircle, FaTimesCircle } from "react-icons/fa";

export function AuthModal({ open, onClose, onLogin, onSignup }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState({
    hasMinLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false,
    hasSpecialChar: false,
  });

  // Reset form when modal opens/closes or mode changes
  useEffect(() => {
    if (open) {
      setEmail("");
      setPassword("");
      setDisplayName("");
      setError("");
      setValidationErrors({});
      setShowPassword(false);
      setPasswordStrength({
        hasMinLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false,
      });
    }
  }, [open, mode]);

  // Email validation
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Password strength validation (updated with special character)
  const validatePassword = (password) => {
    const errors = [];
    if (password.length < 8) errors.push("At least 8 characters");
    if (!/[A-Z]/.test(password)) errors.push("One uppercase letter");
    if (!/[a-z]/.test(password)) errors.push("One lowercase letter");
    if (!/[0-9]/.test(password)) errors.push("One number");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push("One special character (!@#$%^&*...)");
    return errors;
  };

  // Real-time email validation on change
  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);

    if (value && !validateEmail(value)) {
      setValidationErrors((prev) => ({ ...prev, email: "Invalid email format" }));
    } else {
      setValidationErrors((prev) => {
        const { email, ...rest } = prev;
        return rest;
      });
    }
  };

  // Real-time password validation on change
  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);

    // Update password strength indicators
    const strength = {
      hasMinLength: value.length >= 8,
      hasUpperCase: /[A-Z]/.test(value),
      hasLowerCase: /[a-z]/.test(value),
      hasNumber: /[0-9]/.test(value),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(value),
    };
    setPasswordStrength(strength);

    // Validate for both login and signup
    const errors = validatePassword(value);
    if (value && errors.length > 0) {
      setValidationErrors((prev) => ({
        ...prev,
        password: errors.join(", "),
      }));
    } else {
      setValidationErrors((prev) => {
        const { password, ...rest } = prev;
        return rest;
      });
    }
  };

  // Real-time name validation on change
  const handleNameChange = (e) => {
    const value = e.target.value;
    setDisplayName(value);

    if (mode === "signup") {
      if (!value.trim()) {
        setValidationErrors((prev) => ({ ...prev, displayName: "Name is required" }));
      } else if (value.trim().length < 2) {
        setValidationErrors((prev) => ({ ...prev, displayName: "Name must be at least 2 characters" }));
      } else {
        setValidationErrors((prev) => {
          const { displayName, ...rest } = prev;
          return rest;
        });
      }
    }
  };

  // Form validation before submit
  const validateForm = () => {
    const errors = {};

    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!validateEmail(email)) {
      errors.email = "Invalid email format";
    }

    if (!password.trim()) {
      errors.password = "Password is required";
    } else {
      const passwordErrors = validatePassword(password);
      if (passwordErrors.length > 0) {
        errors.password = passwordErrors.join(", ");
      }
    }

    if (mode === "signup") {
      if (!displayName.trim()) {
        errors.displayName = "Name is required";
      } else if (displayName.trim().length < 2) {
        errors.displayName = "Name must be at least 2 characters";
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        await onSignup(email.trim(), password, displayName.trim(), setError);
      } else {
        await onLogin(email.trim(), password, setError);
      }
    } catch (err) {
      setError(err.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const switchMode = () => {
    setMode(mode === "login" ? "signup" : "login");
    setError("");
    setValidationErrors({});
    setPasswordStrength({
      hasMinLength: false,
      hasUpperCase: false,
      hasLowerCase: false,
      hasNumber: false,
      hasSpecialChar: false,
    });
  };

  if (!open) return null;

  // Calculate password strength percentage
  const strengthCount = Object.values(passwordStrength).filter(Boolean).length;
  const strengthPercentage = (strengthCount / 5) * 100;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-slideUp max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors z-10"
          aria-label="Close"
        >
          <FaTimes size={20} />
        </button>

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-2xl px-8 py-4 text-center">
          <div className="w-20 h-20 bg-white rounded-full mx-auto flex items-center justify-center shadow-lg mb-4">
            <FaLock className="text-blue-600 text-3xl" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-blue-100 text-sm">
            {mode === "login"
              ? "Sign in to continue to NoteCraft"
              : "Join NoteCraft to start collaborating"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {/* Email field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaEnvelope className="text-gray-400" />
              </div>
              <input
                type="email"
                className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors ${validationErrors.email
                    ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                  }`}
                placeholder="you@example.com"
                value={email}
                onChange={handleEmailChange}
                disabled={loading}
                autoComplete="email"
              />
            </div>
            {validationErrors.email && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <FaTimesCircle />
                {validationErrors.email}
              </p>
            )}
          </div>

          {/* Name field (signup only) */}
          {mode === "signup" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaUser className="text-gray-400" />
                </div>
                <input
                  type="text"
                  className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors ${validationErrors.displayName
                      ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                    }`}
                  placeholder="John Doe"
                  value={displayName}
                  onChange={handleNameChange}
                  disabled={loading}
                  autoComplete="name"
                />
              </div>
              {validationErrors.displayName && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <FaTimesCircle />
                  {validationErrors.displayName}
                </p>
              )}
            </div>
          )}

          {/* Password field */}
          {/* Password field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaLock className="text-gray-400" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                className={`w-full pl-10 pr-12 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors ${validationErrors.password
                    ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                  }`}
                placeholder={mode === "signup" ? "Create a strong password" : "Enter your password"}
                value={password}
                onChange={handlePasswordChange}
                disabled={loading}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                tabIndex={-1}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* Single line error message */}
            {validationErrors.password && (
              <p className="text-red-500 text-xs mt-2 flex items-start gap-1">
                <FaTimesCircle className="flex-shrink-0 mt-0.5" />
                <span>
                  Password must contain at least 8 characters with uppercase letter, lowercase letter, number, and special character (!@#$%^&*...)
                </span>
              </p>
            )}

            {/* Helper text (optional) */}
            {!validationErrors.password && password.length > 0 && (
              <p className="text-gray-500 text-xs mt-2">
                Use a strong password with mixed characters
              </p>
            )}
          </div>


          {/* Error message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-1 rounded-lg text-sm flex items-start gap-2">
              <FaTimesCircle className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all shadow-lg ${loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl transform hover:scale-[1.02]"
              }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
                {mode === "login" ? "Signing in..." : "Creating account..."}
              </span>
            ) : (
              <span>{mode === "login" ? "Sign In" : "Create Account"}</span>
            )}
          </button>

          {/* Toggle mode */}
          <div className="text-center text-sm text-gray-600">
            {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={switchMode}
              className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
              disabled={loading}
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
