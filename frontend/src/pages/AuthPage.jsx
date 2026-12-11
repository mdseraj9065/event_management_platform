// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";

// export default function AuthPage({ mode }) {
//   const isRegister = mode === "register";

//   const { authenticate } = useAuth();
//   const navigate = useNavigate();

//   const [form, setForm] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     password: "",
//     description: "",
//   });

//   const [logo, setLogo] = useState(null);
//   const [preview, setPreview] = useState("");

//   const [error, setError] = useState("");
//   const [busy, setBusy] = useState(false);

//   const change = (e) => {
//     setForm({
//       ...form,
//       [e.target.name]: e.target.value,
//     });
//   };

//   // Handle logo selection
//   const handleLogoChange = (e) => {
//     const file = e.target.files?.[0];

//     if (!file) return;

//     const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

//     if (!allowedTypes.includes(file.type)) {
//       setError("Only JPG, PNG and WEBP images are allowed");
//       e.target.value = "";
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       setError("Logo size must be less than 5 MB");
//       e.target.value = "";
//       return;
//     }

//     setError("");
//     setLogo(file);

//     // Generate image preview
//     setPreview(URL.createObjectURL(file));
//   };

//   // Submit registration/login
//   async function submit(e) {
//     e.preventDefault();
//     setError("");
//     setBusy(true);

//     try {
//       if (isRegister) {
//         // FormData is required for file upload
//         const formData = new FormData();

//         formData.append("name", form.name);
//         formData.append("email", form.email);
//         formData.append("phone", form.phone);
//         formData.append("password", form.password);
//         formData.append("description", form.description);

//         if (logo) {
//           formData.append("logo", logo);
//         }

//         await authenticate("register", formData);
//       } else {
//         await authenticate("login", form);
//       }

//       navigate("/");
//     } catch (err) {
//       setError(err.response?.data?.message || "Something went wrong");
//     } finally {
//       setBusy(false);
//     }
//   }

//   const input =
//     "w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500";

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-slate-950 p-5">
//       <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
//         <div className="mb-7 text-2xl font-black">
//           evently<span className="text-indigo-600">.</span>
//         </div>

//         <h1 className="text-2xl font-bold">
//           {isRegister ? "Create your organization" : "Welcome back"}
//         </h1>

//         <p className="mb-6 mt-2 text-sm text-slate-500">
//           {isRegister
//             ? "Set up your workspace and start hosting events."
//             : "Sign in to manage your events and registrations."}
//         </p>

//         <form onSubmit={submit} className="space-y-3">
//           {error && (
//             <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
//               {error}
//             </p>
//           )}

//           {isRegister && (
//             <>
//               <input
//                 required
//                 name="name"
//                 placeholder="Organization name"
//                 value={form.name}
//                 onChange={change}
//                 className={input}
//               />

//               <input
//                 required
//                 name="phone"
//                 placeholder="Phone number"
//                 value={form.phone}
//                 onChange={change}
//                 className={input}
//               />

//               <textarea
//                 name="description"
//                 placeholder="Organization description"
//                 value={form.description}
//                 onChange={change}
//                 className={input}
//               />

//               {/* Organization logo upload */}
//               <div className="rounded-xl border border-dashed border-slate-300 p-5">
//                 <label className="mb-3 block text-sm font-semibold">
//                   Organization Logo
//                 </label>

//                 <input
//                   type="file"
//                   accept="image/png,image/jpeg,image/webp"
//                   onChange={handleLogoChange}
//                   className="w-full text-sm"
//                 />

//                 <p className="mt-2 text-xs text-slate-400">
//                   PNG, JPG or WEBP. Maximum size 5 MB.
//                 </p>

//                 {preview && (
//                   <div className="mt-4">
//                     <p className="mb-2 text-xs font-semibold text-slate-500">
//                       Logo Preview
//                     </p>

//                     <img
//                       src={preview}
//                       alt="Organization logo preview"
//                       className="h-24 w-24 rounded-xl border object-contain p-2"
//                     />
//                   </div>
//                 )}
//               </div>
//             </>
//           )}

//           <input
//             required
//             type="email"
//             name="email"
//             placeholder="Email"
//             value={form.email}
//             onChange={change}
//             className={input}
//           />

//           <input
//             required
//             minLength="8"
//             type="password"
//             name="password"
//             placeholder="Password (min. 8 characters)"
//             value={form.password}
//             onChange={change}
//             className={input}
//           />

//           <button
//             disabled={busy}
//             className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
//           >
//             {busy
//               ? "Please wait..."
//               : isRegister
//                 ? "Create account"
//                 : "Sign in"}
//           </button>
//         </form>

//         <p className="mt-6 text-center text-sm text-slate-500">
//           {isRegister ? "Already registered? " : "New to Evently? "}

//           <Link
//             className="font-semibold text-indigo-600"
//             to={isRegister ? "/login" : "/register"}
//           >
//             {isRegister ? "Sign in" : "Create an account"}
//           </Link>
//         </p>
//       </div>
//     </div>
//   );
// }


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";

  const { authenticate } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    description: "",
  });

  const [logo, setLogo] = useState(null);
  const [preview, setPreview] = useState("");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Password visibility state
  const [showPassword, setShowPassword] = useState(false);

  // Handle input changes
  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Handle logo selection
  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Logo size must be less than 5 MB");
      e.target.value = "";
      return;
    }

    setError("");
    setLogo(file);

    // Generate image preview
    setPreview(URL.createObjectURL(file));
  };

  // Submit registration/login
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      if (isRegister) {
        // FormData is required for file upload
        const formData = new FormData();

        formData.append("name", form.name);
        formData.append("email", form.email);
        formData.append("phone", form.phone);
        formData.append("password", form.password);
        formData.append("description", form.description);

        if (logo) {
          formData.append("logo", logo);
        }

        await authenticate("register", formData);
      } else {
        await authenticate("login", form);
      }

      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  // Common input styling
  const input =
    "w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        {/* Brand logo */}
        <div className="mb-7 text-2xl font-black">
          evently
          <span className="text-indigo-600">.</span>
        </div>

        {/* Page heading */}
        <h1 className="text-2xl font-bold">
          {isRegister ? "Create your organization" : "Welcome back"}
        </h1>

        <p className="mb-6 mt-2 text-sm text-slate-500">
          {isRegister
            ? "Set up your workspace and start hosting events."
            : "Sign in to manage your events and registrations."}
        </p>

        {/* Authentication form */}
        <form onSubmit={submit} className="space-y-3">
          {/* Error message */}
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          {/* Organization registration fields */}
          {isRegister && (
            <>
              <input
                required
                name="name"
                placeholder="Organization name"
                value={form.name}
                onChange={change}
                className={input}
              />

              <input
                required
                name="phone"
                placeholder="Phone number"
                value={form.phone}
                onChange={change}
                className={input}
              />

              <textarea
                name="description"
                placeholder="Organization description"
                value={form.description}
                onChange={change}
                className={input}
              />

              {/* Organization logo upload */}
              <div className="rounded-xl border border-dashed border-slate-300 p-5">
                <label className="mb-3 block text-sm font-semibold">
                  Organization Logo
                </label>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoChange}
                  className="w-full text-sm"
                />

                <p className="mt-2 text-xs text-slate-400">
                  PNG, JPG or WEBP. Maximum size 5 MB.
                </p>

                {/* Logo preview */}
                {preview && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold text-slate-500">
                      Logo Preview
                    </p>

                    <img
                      src={preview}
                      alt="Organization logo preview"
                      className="h-24 w-24 rounded-xl border object-contain p-2"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {/* Email input */}
          <input
            required
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={change}
            className={input}
            autoComplete="email"
          />

          {/* Password input with visibility toggle */}
          <div className="relative">
            <input
              required
              minLength={8}
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password (min. 8 characters)"
              value={form.password}
              onChange={change}
              className={`${input} pr-12`}
              autoComplete={isRegister ? "new-password" : "current-password"}
            />

            {/* Eye toggle button */}
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-indigo-600"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {busy
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        {/* Login / Register navigation */}
        <p className="mt-6 text-center text-sm text-slate-500">
          {isRegister ? "Already registered? " : "New to Evently? "}

          <Link
            className="font-semibold text-indigo-600"
            to={isRegister ? "/login" : "/register"}
            onClick={() => setShowPassword(false)}
          >
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
    </div>
  );
}

